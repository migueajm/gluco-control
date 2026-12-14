
import { PatientService } from "../services/patient.service.js";
import { state } from "../core/state.js";
import { DateUtils } from "../utils/date.utils.js";
import { LayoutView } from "./layout.view.js";

export const PatientsView = {

    render() {

        const patients = PatientService.getActive();
        const selected = state.get("currentPatient");

        return `

            <div class="page-header">

                <div>
                    <h1 class="page-title">
                        Pacientes
                    </h1>

                    <p class="page-subtitle">
                        Administración de expedientes médicos
                    </p>
                </div>

                <button class="btn btn-primary"
                        data-action="new-patient">
                    + Nuevo paciente
                </button>

            </div>

            <div class="card">

                <div class="form-group">

                    <input
                        type="search"
                        class="form-control"
                        id="patient-search"
                        placeholder="Buscar paciente..."
                    >

                </div>

                <div class="table-container">

                    <table class="data-table">

                        <thead>
                            <tr>
                                <th>Paciente</th>
                                <th>Fecha nacimiento</th>
                                <th>Edad</th>
                                <th>Expediente</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody id="patients-table">

                            ${patients.length
                ? patients.map(patient =>
                    this.renderRow(patient, selected)
                ).join("")
                : `
                                    <tr>
                                        <td colspan="5">
                                            <div class="empty-state">
                                                No hay pacientes registrados.
                                                <br><br>
                                                Registre el primer paciente.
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

    renderRow(patient, selected) {

        const active =
            selected?.id === patient.id;

        const safe = LayoutView.escape;

        const age = DateUtils.calculateAge(
            patient.birthDate
        );

        return `

            <tr data-patient-name="${safe(patient.name.toLowerCase())}">

                <td>
                    <strong>${safe(patient.name)}</strong>
                </td>

                <td>
                    ${DateUtils.format(patient.birthDate)}
                </td>

                <td>
                    ${age === null ? "—" : `${age} años`}
                </td>

                <td>
                    ${active
                ? '<span class="badge">Seleccionado</span>'
                : "Disponible"
            }
                </td>

                <td>

                    <button class="btn btn-secondary"
                            data-action="select-patient"
                            data-id="${safe(patient.id)}">
                        Abrir
                    </button>

                    <button class="btn btn-secondary"
                            data-action="edit-patient"
                            data-id="${safe(patient.id)}">
                        Editar
                    </button>

                    <button class="btn btn-secondary"
                            data-action="patient-settings"
                            data-id="${safe(patient.id)}">
                        Metas
                    </button>

                    <button class="btn btn-danger"
                            data-action="archive-patient"
                            data-id="${safe(patient.id)}">
                        Archivar
                    </button>

                </td>

            </tr>
        `;
    },

    patientForm(patient = null) {

        const editing = Boolean(patient);
        const safe = LayoutView.escape;

        return `

            <div class="modal">

                <div class="modal-content">

                    <div class="modal-header">

                        <h2>
                            ${editing
                ? "Editar paciente"
                : "Nuevo paciente"
            }
                        </h2>

                        <button class="btn btn-secondary"
                                data-action="close-modal">
                            ✕
                        </button>

                    </div>

                    <form id="patient-form"
                          data-id="${editing ? safe(patient.id) : ""}">

                        <div class="form-group">

                            <label>Nombre completo *</label>

                            <input
                                class="form-control"
                                name="name"
                                required
                                minlength="3"
                                maxlength="120"
                                value="${editing ? safe(patient.name) : ""}"
                            >

                        </div>

                        <div class="form-grid">

                            <div class="form-group">

                                <label>Fecha de nacimiento</label>

                                <input
                                    type="date"
                                    class="form-control"
                                    name="birthDate"
                                    max="${DateUtils.today()}"
                                    value="${editing ? safe(patient.birthDate) : ""}"
                                >

                            </div>

                            <div class="form-group">

                                <label>Sexo</label>

                                <select class="form-control"
                                        name="gender">

                                    <option value="">
                                        No especificado
                                    </option>

                                    <option value="M"
                                        ${patient?.gender === "M" ? "selected" : ""}>
                                        Masculino
                                    </option>

                                    <option value="F"
                                        ${patient?.gender === "F" ? "selected" : ""}>
                                        Femenino
                                    </option>

                                    <option value="O"
                                        ${patient?.gender === "O" ? "selected" : ""}>
                                        Otro
                                    </option>

                                </select>

                            </div>

                        </div>

                        <div class="form-group">

                            <label>Teléfono</label>

                            <input
                                type="tel"
                                class="form-control"
                                name="phone"
                                maxlength="30"
                                value="${editing ? safe(patient.phone) : ""}"
                            >

                        </div>

                        <div class="form-group">

                            <label>Observaciones</label>

                            <textarea
                                class="form-control"
                                name="notes"
                                rows="3"
                                maxlength="2000"
                            >${editing ? safe(patient.notes) : ""}</textarea>

                        </div>

                        <div class="modal-footer">

                            <button type="button"
                                    class="btn btn-secondary"
                                    data-action="close-modal">
                                Cancelar
                            </button>

                            <button type="submit"
                                    class="btn btn-primary">
                                Guardar paciente
                            </button>

                        </div>

                    </form>

                </div>

            </div>
        `;
    },

    settingsForm(patientId) {

        const settings = PatientService.getSettings(patientId);
        const safe = LayoutView.escape;

        return `

            <div class="modal">

                <div class="modal-content">

                    <div class="modal-header">

                        <h2>Metas del paciente</h2>

                        <button class="btn btn-secondary"
                                data-action="close-modal">
                            ✕
                        </button>

                    </div>

                    <form id="settings-form"
                          data-id="${safe(patientId)}">

                        <h3 class="card-title">
                            Glucosa (mg/dL)
                        </h3>

                        <div class="form-grid">

                            <div class="form-group">
                                <label>Ayuno - mínimo</label>
                                <input type="number"
                                       class="form-control"
                                       name="fastingMin"
                                       min="0"
                                       max="1000"
                                       required
                                       value="${settings.glucose.fasting.min}">
                            </div>

                            <div class="form-group">
                                <label>Ayuno - máximo</label>
                                <input type="number"
                                       class="form-control"
                                       name="fastingMax"
                                       min="0"
                                       max="1000"
                                       required
                                       value="${settings.glucose.fasting.max}">
                            </div>

                            <div class="form-group">
                                <label>Después de alimentos - mínimo</label>
                                <input type="number"
                                       class="form-control"
                                       name="postMealMin"
                                       min="0"
                                       max="1000"
                                       required
                                       value="${settings.glucose.postMeal.min}">
                            </div>

                            <div class="form-group">
                                <label>Después de alimentos - máximo</label>
                                <input type="number"
                                       class="form-control"
                                       name="postMealMax"
                                       min="0"
                                       max="1000"
                                       required
                                       value="${settings.glucose.postMeal.max}">
                            </div>
                            <div class="form-grid">

    <div class="form-group">
        <label>Antes de alimentos - mínimo</label>

        <input type="number"
               class="form-control"
               name="beforeMealMin"
               min="0"
               max="1000"
               required
               value="${settings.glucose.beforeMeal.min}">
    </div>

    <div class="form-group">
        <label>Antes de alimentos - máximo</label>

        <input type="number"
               class="form-control"
               name="beforeMealMax"
               min="0"
               max="1000"
               required
               value="${settings.glucose.beforeMeal.max}">
    </div>

</div>
                        </div>

                        <br>

                        <h3 class="card-title">
                            Presión arterial (mmHg)
                        </h3>

                        <div class="form-grid">

                            <div class="form-group">
                                <label>Sistólica máxima de referencia</label>
                                <input type="number"
                                       class="form-control"
                                       name="systolicMax"
                                       min="1"
                                       max="300"
                                       required
                                       value="${settings.bloodPressure.systolicMax}">
                            </div>

                            <div class="form-group">
                                <label>Diastólica máxima de referencia</label>
                                <input type="number"
                                       class="form-control"
                                       name="diastolicMax"
                                       min="1"
                                       max="200"
                                       required
                                       value="${settings.bloodPressure.diastolicMax}">
                            </div>

                        </div>

                        <p class="page-subtitle">
                            Estos valores son metas configurables,
                            no diagnósticos ni límites de seguridad.
                        </p>

                        <div class="modal-footer">

                            <button type="button"
                                    class="btn btn-secondary"
                                    data-action="close-modal">
                                Cancelar
                            </button>

                            <button type="submit"
                                    class="btn btn-primary">
                                Guardar metas
                            </button>

                        </div>

                    </form>

                </div>

            </div>
        `;
    }
};
