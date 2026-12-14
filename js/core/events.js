
import { PatientService } from "../services/patient.service.js";
import { state } from "./state.js";
import { Router } from "./router.js";
import { PatientsView } from "../views/patients.view.js";
import { GlucoseService } from "../services/glucose.service.js";
import { GlucoseView } from "../views/glucose.view.js";
import { PressureService } from "../services/pressure.service.js";
import { PressureView } from "../views/pressure.view.js";

export const Events = {

	init() {

		document.addEventListener("click", event => {

			const actionElement = event.target.closest("[data-action]");

			if (!actionElement) return;

			this.handleAction(actionElement);
		});

		document.addEventListener("submit", event => {

			if (event.target.id === "patient-form") {
				event.preventDefault();
				this.savePatient(event.target);
			}

			if (event.target.id === "settings-form") {
				event.preventDefault();
				this.saveSettings(event.target);
			}

			if (event.target.id === "glucose-form") {
				event.preventDefault();
				this.saveGlucose(event.target);
			}

			if (event.target.id === "pressure-form") {
				event.preventDefault();
				this.savePressure(event.target);
			}
		});

		document.addEventListener("input", event => {

			if (event.target.id === "patient-search") {
				this.searchPatients(event.target.value);
			}
		});

		document.addEventListener("input", event => {

			if (event.target.id === "glucose-search") {
				this.filterGlucose();
			}
		});

		document.addEventListener("change", event => {

			if (event.target.id === "glucose-filter-date") {
				this.filterGlucose();
			}
		});

		document.addEventListener("input", event => {
			if (event.target.id === "pressure-search") {
				this.filterPressure();
			}
		});

		document.addEventListener("change", event => {
			if (event.target.id === "pressure-filter-date") {
				this.filterPressure();
			}
		});
	},

	handleAction(element) {

		const { action, id } = element.dataset;

		try {

			switch (action) {

				case "new-patient":
					this.showModal(PatientsView.patientForm());
					break;

				case "edit-patient": {

					const patient = PatientService.getById(id);

					if (patient) {
						this.showModal(
							PatientsView.patientForm(patient)
						);
					}

					break;
				}

				case "patient-settings":
					this.showModal(
						PatientsView.settingsForm(id)
					);
					break;

				case "select-patient": {

					const patient = PatientService.getById(id);

					if (!patient || !patient.active) {
						throw new Error("Expediente no disponible.");
					}

					state.setCurrentPatient(patient);

					Router.navigate("dashboard");

					this.closeModal();

					break;
				}

				case "new-glucose": {

					if (!state.get("currentPatient")) {
						throw new Error("Selecciona un paciente.");
					}

					this.showModal(GlucoseView.form());

					break;
				}

				case "edit-glucose": {

					const patient = state.get("currentPatient");

					if (!patient) {
						throw new Error("No hay un paciente seleccionado.");
					}

					const record = GlucoseService.getById(
						patient.id,
						id
					);

					if (!record) {
						throw new Error("Medición no encontrada.");
					}

					this.showModal(GlucoseView.form(record));

					break;
				}

				case "new-pressure":
					this.showModal(PressureView.form());
					break;

				case "edit-pressure":
					this.editPressure(element.dataset.id);
					break;

				case "delete-pressure":
					this.deletePressure(element.dataset.id);
					break;

				case "clear-pressure-filter":
					this.clearPressureFilter();
					break;

				case "delete-glucose": {

					const patient = state.get("currentPatient");

					if (!patient) {
						throw new Error("No hay un paciente seleccionado.");
					}

					if (!confirm("¿Desea eliminar esta medición?")) {
						return;
					}

					GlucoseService.delete(patient.id, id);

					Router.render();

					this.toast("Medición eliminada correctamente.");

					break;
				}

				case "clear-glucose-filter": {

					document.getElementById("glucose-search").value = "";
					document.getElementById("glucose-filter-date").value = "";

					this.filterGlucose();

					break;
				}

				case "archive-patient":

					if (!confirm(
						"¿Desea archivar este expediente? Los registros se conservarán."
					)) return;

					PatientService.archive(id);

					if (state.get("currentPatient")?.id === id) {
						state.clearCurrentPatient();
						localStorage.removeItem(
							"glucocontrol:v1:session:currentPatientId"
						);
					}

					Router.render();
					this.toast("Paciente archivado.");

					break;

				case "close-modal":
					this.closeModal();
					break;

				case "go-patients":
					Router.navigate("patients");
					break;
			}

		} catch (error) {

			this.toast(error.message, true);
		}
	},


	saveGlucose(form) {

		try {

			const patient = state.get("currentPatient");

			if (!patient) {
				throw new Error("No hay un paciente seleccionado.");
			}

			const data = Object.fromEntries(
				new FormData(form).entries()
			);

			const recordId = form.dataset.id;

			if (recordId) {

				GlucoseService.update(
					patient.id,
					recordId,
					data
				);

			} else {

				GlucoseService.create(
					patient.id,
					data
				);
			}

			this.closeModal();

			Router.render();

			this.toast(
				recordId
					? "Medición actualizada correctamente."
					: "Medición registrada correctamente."
			);

		} catch (error) {

			this.toast(error.message, true);
		}
	},

	savePressure(form) {
		try {
			const patient = state.get("currentPatient");

			if (!patient) {
				throw new Error("No hay un paciente seleccionado.");
			}

			const data = Object.fromEntries(new FormData(form).entries());

			if (form.dataset.id) {
				PressureService.update(patient.id, form.dataset.id, data);
			} else {
				PressureService.create(patient.id, data);
			}

			this.closeModal();
			Router.render();
			this.toast(
				form.dataset.id
					? "Medición actualizada correctamente."
					: "Medición registrada correctamente."
			);
		} catch (error) {
			this.toast(error.message, true);
		}
	},
	editPressure(id) {
		try {
			const patient = state.get("currentPatient");
			if (!patient) throw new Error("No hay un paciente seleccionado.");

			const record = PressureService.getById(patient.id, id);

			if (!record) {
				throw new Error("La medición no fue encontrada.");
			}

			this.showModal(PressureView.form(record));
		} catch (error) {
			this.toast(error.message, true);
		}
	},

	deletePressure(id) {
		try {
			const patient = state.get("currentPatient");
			if (!patient) throw new Error("No hay un paciente seleccionado.");

			const confirmed = window.confirm(
				"¿Estás seguro de eliminar esta medición de presión arterial?"
			);

			if (!confirmed) return;

			PressureService.delete(patient.id, id);

			Router.render();
			this.toast("Medición eliminada correctamente.");
		} catch (error) {
			this.toast(error.message, true);
		}
	},

	filterPressure() {
		const search = document
			.getElementById("pressure-search")
			?.value.toLowerCase().trim() || "";

		const date = document
			.getElementById("pressure-filter-date")
			?.value || "";

		document.querySelectorAll("[data-pressure-row]").forEach(row => {
			const matchesText = row.dataset.search.includes(search);
			const matchesDate = !date || row.dataset.date === date;

			row.hidden = !(matchesText && matchesDate);
		});
	},

	clearPressureFilter() {
		const search = document.getElementById("pressure-search");
		const date = document.getElementById("pressure-filter-date");

		if (search) search.value = "";
		if (date) date.value = "";

		this.filterPressure();
	},

	filterGlucose() {

		const search = (
			document.getElementById("glucose-search")?.value ?? ""
		).toLowerCase().trim();

		const date = (
			document.getElementById("glucose-filter-date")?.value ?? ""
		);

		document.querySelectorAll("[data-glucose-row]").forEach(row => {

			const matchesSearch =
				row.dataset.search.includes(search);

			const matchesDate =
				!date || row.dataset.date === date;

			row.hidden = !(matchesSearch && matchesDate);
		});
	},



	savePatient(form) {

		try {

			const data = Object.fromEntries(
				new FormData(form).entries()
			);

			const id = form.dataset.id;

			let patient;

			if (id) {

				patient = PatientService.update(id, data);

			} else {

				patient = PatientService.create(data);
			}

			this.closeModal();

			Router.render();

			this.toast(
				id
					? "Paciente actualizado."
					: "Paciente registrado."
			);

		} catch (error) {

			this.toast(error.message, true);
		}
	},

	saveSettings(form) {

		try {

			const data = Object.fromEntries(
				new FormData(form).entries()
			);

			const patientId = form.dataset.id;

			const settings = {
				glucose: {
					fasting: {
						min: Number(data.fastingMin),
						max: Number(data.fastingMax)
					},

					postMeal: {
						min: Number(data.postMealMin),
						max: Number(data.postMealMax)
					}
				},

				bloodPressure: {
					systolicMax: Number(data.systolicMax),
					diastolicMax: Number(data.diastolicMax)
				},
				beforeMeal: {
					min: Number(data.beforeMealMin),
					max: Number(data.beforeMealMax)
				},
			};

			PatientService.updateSettings(
				patientId,
				settings
			);

			this.closeModal();

			this.toast("Metas actualizadas correctamente.");

		} catch (error) {

			this.toast(error.message, true);
		}
	},

	showModal(html) {

		document.getElementById("modal-root").innerHTML = html;
	},

	closeModal() {

		document.getElementById("modal-root").innerHTML = "";
	},

	toast(message, error = false) {

		const root = document.getElementById("toast-root");

		root.innerHTML = `
            <div class="toast ${error ? "error" : ""}">
                ${this.escape(message)}
            </div>
        `;

		setTimeout(() => {
			root.innerHTML = "";
		}, 3000);
	},

	searchPatients(value) {

		const query = value.trim().toLowerCase();

		document.querySelectorAll(
			"#patients-table tr[data-patient-name]"
		).forEach(row => {

			row.hidden = !row.dataset.patientName.includes(query);
		});
	},

	escape(value) {

		return String(value ?? "").replace(/[&<>"']/g, char => ({
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#39;"
		})[char]);
	}
};
