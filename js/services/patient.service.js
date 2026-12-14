
import { StorageService } from "./storage.service.js";
import { Patient } from "../models/patient.model.js";

const PATIENTS_KEY = "patients";


export const DEFAULT_SETTINGS = {
	glucose: {
		fasting: {
			min: 80,
			max: 130
		},

		beforeMeal: {
			min: 80,
			max: 130
		},

		postMeal: {
			min: 80,
			max: 180
		}
	},

	bloodPressure: {
		systolicMax: 130,
		diastolicMax: 80
	}
};


export const PatientService = {

	getAll() {
		return StorageService.get(PATIENTS_KEY, []);
	},

	getActive() {
		return this.getAll().filter(p => p.active);
	},

	getById(id) {
		return this.getAll().find(p => p.id === id) ?? null;
	},

	create(data) {

		const patient = new Patient(data);
		const patients = this.getAll();

		if (patients.some(p => p.id === patient.id)) {
			throw new Error("El identificador ya existe.");
		}

		// Inicializar el expediente antes de publicarlo
		StorageService.setPatientData(
			patient.id,
			"settings",
			structuredClone(DEFAULT_SETTINGS)
		);

		StorageService.setPatientData(
			patient.id,
			"glucose",
			[]
		);

		StorageService.setPatientData(
			patient.id,
			"pressure",
			[]
		);

		try {

			patients.push(patient);

			StorageService.set(PATIENTS_KEY, patients);

			return patient;

		} catch (error) {

			// Evitar dejar colecciones huérfanas
			StorageService.removePatientData(patient.id, "settings");
			StorageService.removePatientData(patient.id, "glucose");
			StorageService.removePatientData(patient.id, "pressure");

			throw error;
		}
	},

	update(id, changes) {

		const patients = this.getAll();

		const index = patients.findIndex(p => p.id === id);

		if (index === -1) {
			throw new Error("Paciente no encontrado.");
		}

		const updated = new Patient({
			...patients[index],
			...changes,
			id,
			createdAt: patients[index].createdAt
		});

		patients[index] = updated;

		StorageService.set(PATIENTS_KEY, patients);

		return updated;
	},

	archive(id) {
		return this.update(id, {
			active: false
		});
	},

	getSettings(patientId) {

		if (!this.getById(patientId)) {
			throw new Error("Paciente no encontrado.");
		}

		return StorageService.getPatientData(
			patientId,
			"settings",
			structuredClone(DEFAULT_SETTINGS)
		);
	},

	updateSettings(patientId, settings) {

		if (!this.getById(patientId)) {
			throw new Error("Paciente no encontrado.");
		}

		this.validateSettings(settings);

		return StorageService.setPatientData(
			patientId,
			"settings",
			settings
		);
	},


	validateSettings(settings) {

		const glucose = settings?.glucose;
		const pressure = settings?.bloodPressure;

		const validRange = range =>
			Number.isFinite(range?.min) &&
			Number.isFinite(range?.max) &&
			range.min >= 0 &&
			range.max >= range.min;

		if (
			!validRange(glucose?.fasting) ||
			!validRange(glucose?.beforeMeal) ||
			!validRange(glucose?.postMeal)
		) {
			throw new Error("Las metas de glucosa no son válidas.");
		}

		if (
			!Number.isFinite(pressure?.systolicMax) ||
			!Number.isFinite(pressure?.diastolicMax) ||
			pressure.systolicMax <= 0 ||
			pressure.diastolicMax <= 0
		) {
			throw new Error("Las metas de presión no son válidas.");
		}

		return true;
	},

	getCompleteRecord(patientId) {

		const patient = this.getById(patientId);

		if (!patient) {
			throw new Error("Paciente no encontrado.");
		}

		return {
			patient,
			settings: this.getSettings(patientId),

			glucose: StorageService.getPatientData(
				patientId,
				"glucose",
				[]
			),

			pressure: StorageService.getPatientData(
				patientId,
				"pressure",
				[]
			)
		};
	}
};
