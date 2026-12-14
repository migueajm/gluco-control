// js/views/pressure.view.js

import { state } from "../core/state.js";
import { PressureService } from "../services/pressure.service.js";
import { LayoutView } from "./layout.view.js";

export class PressureView {
  static render() {
    const patient = state.get("currentPatient");

    if (!patient) {
      return `<section class="empty-state">
        <h2>Selecciona un paciente</h2>
        <p>Para consultar las mediciones de presión arterial, primero selecciona un paciente.</p>
      </section>`;
    }

    const patientId = patient.id;
    const records = PressureService.getAll(patientId);
    const stats = PressureService.getStatistics(patientId);

    return `
      <section class="page-header">
        <div>
						<h1 class="page-title">
								Control de presión
						</h1>
						<p class="page-subtitle">
								Expediente de ${LayoutView.escape(patient.name)}
						</p>
				</div>
        <button class="btn btn-primary" data-action="new-pressure">
          + Nueva medición
        </button>
      </section>

      <div class="stats-grid">
        <div class="card">
          <div class="stat-label">Mediciones registradas</div>
          <div class="stat-value">${stats.count}</div>
        </div>

        <div class="card">
          <div class="stat-label">Promedio sistólica</div>
          <div class="stat-value">${stats.count ? stats.averageSystolic + " mmHg" : "--"}</div>
        </div>

        <div class="card">
          <div class="stat-label">Promedio diastólica</div>
          <div class="stat-value">${stats.count ? stats.averageDiastolic + " mmHg" : "--"}</div>
        </div>

        <div class="card">
          <div class="stat-label">Promedio pulso</div>
          <div class="stat-value">${stats.averagePulse ?? "--"}${stats.averagePulse !== null ? " lpm" : ""}</div>
        </div>
      </div>
			<br>
      <section class="card">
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
						class="form-control"
            id="pressure-search"
            placeholder="Buscar en observaciones..."
            aria-label="Buscar mediciones"
          />

          <input
            type="date"
            id="pressure-filter-date"
						class="form-control"
            aria-label="Filtrar por fecha"
          />

          <button class="btn btn-secondary" data-action="clear-pressure-filter">
            Limpiar filtros
          </button>
        </div>

        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Presión arterial</th>
                <th>Pulso</th>
                <th>Comparación</th>
                <th>Observaciones</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="pressure-table">
              ${records.length
                ? records.map(record => this.renderRow(patientId, record)).join("")
                : `<tr>
                                        <td colspan="7">
                                            <div class="empty-state">
                                                <h3>Sin mediciones</h3>
                                                <p>
                                                    Registra la primera medición
                                                    de presión de este paciente.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>`
              }
            </tbody>
          </table>
        </div>
      </section>

      <p class="help-text">
        La comparación con la meta configurada es orientativa y no constituye
        un diagnóstico médico.
      </p>
    `;
  }

  static renderRow(patientId, record) {
    const target = PressureService.getTargetStatus(patientId, record);
    const notes = LayoutView.escape(record.notes || "");
    const date = LayoutView.escape(record.date);
    const time = LayoutView.escape(record.time);

    return `
      <tr
        data-pressure-row
        data-date="${date}"
        data-search="${notes.toLowerCase()}"
      >
        <td>${date}</td>
        <td>${time}</td>
        <td><strong>${record.systolic}/${record.diastolic} mmHg</strong></td>
        <td>${record.pulse ?? "--"}${record.pulse !== null ? " lpm" : ""}</td>
        <td>
          <span class="pressure-status ${target.status}">
            ${target.label}
          </span>
        </td>
        <td>${notes || "--"}</td>
        <td class="actions-cell">
          <button
            class="btn btn-small btn-secondary"
            data-action="edit-pressure"
            data-id="${record.id}"
          >Editar</button>

          <button
            class="btn btn-small btn-danger"
            data-action="delete-pressure"
            data-id="${record.id}"
          >Eliminar</button>
        </td>
      </tr>
    `;
  }

  static form(record = null) {
		console.log('pressure')
    const isEditing = Boolean(record);
    const now = new Date();
    const localDate = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");

    const localTime = [
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0")
    ].join(":");

    return `
			<div class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>
                            ${isEditing ? "Editar medición" : "Nueva medición de presión"}
                        </h2>
                        <button class="btn btn-secondary"
                                data-action="close-modal">
                            ✕
                        </button>
                    </div>
      <form id="pressure-form" data-id="${record?.id || ""}">
        <div class="form-grid">
          <div class="form-group">
            <label for="pressure-systolic">Sistólica (mmHg) *</label>
            <input
              id="pressure-systolic"
              name="systolic"
              type="number"
              min="50"
							class="form-control"
              max="300"
              step="1"
              required
              value="${record?.systolic ?? ""}"
              placeholder="Ej. 120"
            />
          </div>

          <div class="form-group">
            <label for="pressure-diastolic">Diastólica (mmHg) *</label>
            <input
              id="pressure-diastolic"
              name="diastolic"
              type="number"
              min="30"
              max="200"
							class="form-control"
              step="1"
              required
              value="${record?.diastolic ?? ""}"
              placeholder="Ej. 80"
            />
          </div>

          <div class="form-group">
            <label for="pressure-pulse">Pulso (lpm)</label>
            <input
              id="pressure-pulse"
              name="pulse"
              type="number"
              min="30"
              max="220"
							class="form-control"
              step="1"
              value="${record?.pulse ?? ""}"
              placeholder="Opcional"
            />
          </div>

          <div class="form-group">
            <label for="pressure-date">Fecha *</label>
            <input
              id="pressure-date"
              name="date"
              type="date"
							class="form-control"
              required
              max="${localDate}"
              value="${record?.date || localDate}"
            />
          </div>

          <div class="form-group">
            <label for="pressure-time">Hora *</label>
            <input
              id="pressure-time"
							class="form-control"
              name="time"
              type="time"
              required
              value="${record?.time || localTime}"
            />
          </div>

          <div class="form-group full-width">
            <label for="pressure-notes">Observaciones</label>
            <textarea
              id="pressure-notes"
							class="form-control"
              name="notes"
              rows="3"
              placeholder="Ej. Antes del desayuno, después de caminar..."
            >${LayoutView.escape(record?.notes || "")}</textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">
            Cancelar
          </button>
          <button type="submit" class="btn btn-primary">
            ${isEditing ? "Guardar cambios" : "Guardar medición"}
          </button>
        </div>
      </form>
			</div>

            </div>
    `;
  }
}