import GlucoPage from "./GlucoPage.js";
import { escapeHtml, field } from "../../GlucoControl/dom.js";
import PatientModel from "../../Models/GlucoControl/PatientModel.js";

export default class PatientsPage extends GlucoPage {
	async mount() {
		const root = this.root();
		root.html(`${this.heading("PACIENTES", "Gestión de pacientes", "Administra perfiles independientes y accede a sus mediciones y metas.")}<div class="gc-panel gc-form-panel"><h2 id="patient-form-title">Nuevo paciente</h2><form id="patient-form" class="row g-3"></form></div><div class="gc-panel"><div class="gc-panel-heading"><div><h2>Pacientes registrados</h2><p id="patient-count"></p></div></div><div class="table-responsive"><table class="table align-middle gc-table"><thead><tr><th>Paciente</th><th>Edad</th><th>Diabetes</th><th>Estatus</th><th>Acciones</th></tr></thead><tbody id="patient-rows"></tbody></table></div></div>`);
		const form = root.qs("#patient-form");
		form.append(field("Nombre", "firstName", "text", "", { required: true }), field("Apellidos", "lastName"), field("Fecha de nacimiento", "birthDate", "date"), field("Sexo", "sex", "text", "", { choices: [["", "Sin especificar"], ["female", "Mujer"], ["male", "Hombre"], ["other", "Otro"]] }), field("Peso (kg)", "weight", "number", "", { min: 0, step: .1 }), field("Estatura (cm)", "height", "number", "", { min: 0, step: .1 }), field("Tipo de diabetes", "diabetesType", "text", "", { choices: [["", "Sin especificar"], ["type1", "Tipo 1"], ["type2", "Tipo 2"], ["gestational", "Gestacional"], ["other", "Otro"]] }), field("Estatus", "active", "text", "true", { choices: [["true", "Activo"], ["false", "Inactivo"]] }), field("Observaciones", "notes", "text", "", { col: "col-12" }));
		const actions = document.createElement("div"); actions.className = "col-12 d-flex gap-2"; actions.innerHTML = `<button class="btn btn-primary" type="submit" id="patient-save">Guardar paciente</button><button class="btn btn-outline-secondary d-none" type="button" id="patient-cancel">Cancelar edición</button>`; form.append(actions);
		let editingId = null;
		const draw = () => {
			const rows = this.store.all("patients");
			root.qs("#patient-count").textContent = `${rows.length} pacientes`;
			root.qs("#patient-rows").innerHTML = rows.map(patient => {
				const model = new PatientModel(patient);
				return `<tr><td><strong>${escapeHtml(model.fullName)}</strong><small class="d-block text-muted">${patient.birthDate ? `Nacido/a ${escapeHtml(patient.birthDate)}` : "Sin fecha de nacimiento"}</small></td><td>${model.age ?? "—"}</td><td>${escapeHtml(patient.diabetesType || "—")}</td><td><span class="badge ${patient.active === false ? "text-bg-secondary" : "text-bg-success"}">${patient.active === false ? "Inactivo" : "Activo"}</span></td><td><div class="gc-row-actions"><button type="button" class="btn btn-sm btn-outline-primary" data-edit="${patient.id}"><i class="bi bi-pencil"></i><span class="visually-hidden">Editar</span></button><button type="button" class="btn btn-sm btn-outline-danger" data-delete="${patient.id}"><i class="bi bi-trash"></i><span class="visually-hidden">Eliminar</span></button></div></td></tr>`;
			}).join("") || `<tr><td colspan="5"><div class="gc-panel-empty">Todavía no hay pacientes. Registra el primero en el formulario.</div></td></tr>`;
			root.qs("#patient-rows").querySelectorAll("[data-edit]").forEach(button => button.addEventListener("click", () => {
				const record = this.store.find("patients", button.dataset.edit);
				editingId = record.id;
				new PatientModel(record);
				for (const [key, value] of Object.entries(record)) { const input = form.elements.namedItem(key); if (input && key !== "id") input.value = value ?? ""; }
				root.qs("#patient-form-title").textContent = "Editar paciente"; root.qs("#patient-save").textContent = "Guardar cambios"; root.qs("#patient-cancel").classList.remove("d-none"); form.scrollIntoView({ behavior: "smooth", block: "start" });
			}));
			root.qs("#patient-rows").querySelectorAll("[data-delete]").forEach(button => button.addEventListener("click", () => {
				const id = button.dataset.delete, record = this.store.find("patients", id);
				const count = ["glucose", "bloodPressure"].reduce((sum, table) => sum + this.store.all(table).filter(row => row.patientId === id).length, 0);
				if (!confirm(`¿Eliminar a ${[record.firstName, record.lastName].filter(Boolean).join(" ")}? También se eliminarán ${count} mediciones, sus metas y su historial.`)) return;
				this.store.remove("patients", id); draw(); this.app.updatePatientOptions();
			}));
		};
		form.addEventListener("submit", event => {
			event.preventDefault();
			try {
				const payload = Object.fromEntries(new FormData(form).entries());
				payload.weight = payload.weight === "" ? null : Number(payload.weight);
				payload.height = payload.height === "" ? null : Number(payload.height);
				payload.active = payload.active === "true";
				const saved = this.store.save("patients", { ...payload, id: editingId });
				if (!this.app.selectedPatientId) { this.app.selectedPatientId = saved.id; this.store.setPreference("selectedPatientId", saved.id); }
				form.reset(); editingId = null; root.qs("#patient-form-title").textContent = "Nuevo paciente"; root.qs("#patient-save").textContent = "Guardar paciente"; root.qs("#patient-cancel").classList.add("d-none"); draw(); this.app.updatePatientOptions();
			} catch (error) { alert(error.message); }
		});
		root.qs("#patient-cancel").addEventListener("click", () => { form.reset(); editingId = null; root.qs("#patient-form-title").textContent = "Nuevo paciente"; root.qs("#patient-save").textContent = "Guardar paciente"; root.qs("#patient-cancel").classList.add("d-none"); });
		draw(); return root.mount();
	}
}
