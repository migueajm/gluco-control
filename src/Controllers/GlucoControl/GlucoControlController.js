/** Coordinates app-level selection and refresh events without owning domain data. */
export default class GlucoControlController {
	constructor(application) { this.application = application; }
	selectPatient(patientId) {
		const patient = patientId ? this.application.service.find("patients", patientId) : null;
		if (patient && patient.active === false) throw new Error("El paciente está inactivo.");
		this.application.selectedPatientId = patient?.id ?? "";
		this.application.service.setPreference("selectedPatientId", patient?.id ?? "");
		this.application.events.emit("patient.changed", this.application.selectedPatientId);
		return this.application.selectedPatientId;
	}
	refresh() { return this.application.refresh(); }
}
