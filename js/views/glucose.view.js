
import { state } from "../core/state.js";
import { GlucoseService } from "../services/glucose.service.js";
import { GLUCOSE_MOMENTS } from "../models/glucose.model.js";
import { DateUtils } from "../utils/date.utils.js";
import { LayoutView } from "./layout.view.js";

export const GlucoseView = {

    render() {

        const patient = state.get("currentPatient");

        if (!patient) {
            return `
                <div class="card empty-state">
                    Selecciona un paciente para continuar.
                </div>
            `;
        }

        const stats = GlucoseService.getStatistics(patient.id);
        const records = GlucoseService.getAll(patient.id);

        const safe = LayoutView.escape;

        return `

            <div class="page-header">

                <div>
                    <h1 class="page-title">
                        Control de glucosa
                    </h1>

                    <p class="page-subtitle">
                        Expediente de ${safe(patient.name)}
                    </p>
                </div>

                <button class="btn btn-primary"
                        data-action="new-glucose">
                    + Registrar glucosa
                </button>

            </div>

            <div class="stats-grid">

                <div class="card">
                    <div class="stat-label">
                        Mediciones registradas
                    </div>

                    <div class="stat-value">
                        ${stats.count}
                    </div>
                </div>

                <div class="card">
                    <div class="stat-label">
                        Promedio histórico
                    </div>

                    <div class="stat-value">
                        ${stats.average ?? "—"}
                        <small>mg/dL</small>
                    </div>
                </div>

                <div class="card">
                    <div class="stat-label">
                        Valor mínimo
                    </div>

                    <div class="stat-value">
                        ${stats.minimum ?? "—"}
                        <small>mg/dL</small>
                    </div>
                </div>

                <div class="card">
                    <div class="stat-label">
                        Valor máximo
                    </div>

                    <div class="stat-value">
                        ${stats.maximum ?? "—"}
                        <small>mg/dL</small>
                    </div>
                </div>

            </div>

            <br>

            <div class="card">

                <div class="section-header">

                    <div>
                        <h3 class="card-title">
                            Historial de mediciones
                        </h3>

                        <p class="page-subtitle">
                            Consulta los registros del paciente.
                        </p>
                    </div>

                </div>

                <div class="filter-grid">

                    <input
                        type="search"
                        id="glucose-search"
                        class="form-control"
                        placeholder="Buscar por momento u observación..."
                    >

                    <input
                        type="date"
                        id="glucose-filter-date"
                        class="form-control"
                        aria-label="Filtrar por fecha"
                    >

                    <button class="btn btn-secondary"
                            data-action="clear-glucose-filter">
                        Limpiar filtros
                    </button>

                </div>

                <br>

                <div class="table-container">

                    <table class="data-table">

                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Hora</th>
                                <th>Momento</th>
                                <th>Glucosa</th>
                                <th>Meta</th>
                                <th>Observaciones</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody id="glucose-table">

                            ${records.length
                                ? records.map(record =>
                                    this.renderRow(patient.id, record)
                                ).join("")
                                : `
                                    <tr>
                                        <td colspan="7">
                                            <div class="empty-state">
                                                <h3>Sin mediciones</h3>
                                                <p>
                                                    Registra la primera medición
                                                    de glucosa de este paciente.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                `
                            }

                        </tbody>

                    </table>

                </div>

            </div>
        `;
    },

    renderRow(patientId, record) {

        const safe = LayoutView.escape;

        const result = GlucoseService.getTargetStatus(
            patientId,
            record
        );

        const labels = {
            within: "Dentro de meta",
            below: "Por debajo",
            above: "Por encima",
            unconfigured: "Sin meta"
        };

        return `

            <tr
                data-glucose-row
                data-date="${safe(record.date)}"
                data-search="${safe(
                    `${GLUCOSE_MOMENTS[record.moment]} ${record.value} ${record.notes}`
                        .toLowerCase()
                )}"
            >

                <td>
                    ${DateUtils.format(record.date)}
                </td>

                <td>${safe(record.time)}</td>

                <td>
                    ${safe(GLUCOSE_MOMENTS[record.moment])}
                </td>

                <td>
                    <strong>${record.value} mg/dL</strong>
                </td>

                <td>
                    <span class="glucose-status ${result.status}">
                        ${labels[result.status]}
                    </span>
                </td>

                <td>
                    ${safe(record.notes || "—")}
                </td>

                <td>

                    <button class="btn btn-secondary"
                            data-action="edit-glucose"
                            data-id="${safe(record.id)}">
                        Editar
                    </button>

                    <button class="btn btn-danger"
                            data-action="delete-glucose"
                            data-id="${safe(record.id)}">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;
    },

    form(record = null) {

        const editing = Boolean(record);
        const safe = LayoutView.escape;

        return `

            <div class="modal">

                <div class="modal-content">

                    <div class="modal-header">

                        <h2>
                            ${editing
                                ? "Editar medición"
                                : "Registrar glucosa"
                            }
                        </h2>

                        <button class="btn btn-secondary"
                                data-action="close-modal">
                            ✕
                        </button>

                    </div>

                    <form id="glucose-form"
                          data-id="${editing ? safe(record.id) : ""}">

                        <div class="form-group">

                            <label>Momento de medición *</label>

                            <select class="form-control"
                                    name="moment"
                                    required>

                                ${Object.entries(GLUCOSE_MOMENTS)
                                    .map(([key, label]) => `
                                        <option value="${key}"
                                            ${record?.moment === key ? "selected" : ""}>
                                            ${label}
                                        </option>
                                    `).join("")
                                }

                            </select>

                        </div>

                        <div class="form-group">

                            <label>Glucosa (mg/dL) *</label>

                            <input
                                type="number"
                                name="value"
                                class="form-control"
                                min="20"
                                max="1000"
                                step="1"
                                required
                                placeholder="Ej. 110"
                                value="${editing ? record.value : ""}"
                            >

                        </div>

                        <div class="form-grid">

                            <div class="form-group">

                                <label>Fecha *</label>

                                <input
                                    type="date"
                                    name="date"
                                    class="form-control"
                                    max="${DateUtils.today()}"
                                    required
                                    value="${editing
                                        ? safe(record.date)
                                        : DateUtils.today()
                                    }"
                                >

                            </div>

                            <div class="form-group">

                                <label>Hora *</label>

                                <input
                                    type="time"
                                    name="time"
                                    class="form-control"
                                    required
                                    value="${editing
                                        ? safe(record.time)
                                        : DateUtils.currentTime()
                                    }"
                                >

                            </div>

                        </div>

                        <div class="form-group">

                            <label>Observaciones</label>

                            <textarea
                                name="notes"
                                class="form-control"
                                rows="3"
                                maxlength="1000"
                                placeholder="Observaciones adicionales..."
                            >${editing ? safe(record.notes) : ""}</textarea>

                        </div>

                        <div class="modal-footer">

                            <button type="button"
                                    class="btn btn-secondary"
                                    data-action="close-modal">
                                Cancelar
                            </button>

                            <button type="submit"
                                    class="btn btn-primary">
                                Guardar medición
                            </button>

                        </div>

                    </form>

                </div>

            </div>
        `;
    }
};
