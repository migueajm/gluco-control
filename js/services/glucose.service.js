
import { StorageService } from "./storage.service.js";
import { PatientService } from "./patient.service.js";
import { Glucose } from "../models/glucose.model.js";

export const GlucoseService = {

    validatePatient(patientId) {

        const patient = PatientService.getById(patientId);

        if (!patient || !patient.active) {
            throw new Error(
                "El paciente no existe o su expediente está archivado."
            );
        }

        return patient;
    },

    getAll(patientId) {

        this.validatePatient(patientId);

        const records = StorageService.getPatientData(
            patientId,
            "glucose",
            []
        );

        return [...records].sort((a, b) => {
            const dateA = `${a.date}T${a.time}`;
            const dateB = `${b.date}T${b.time}`;

            return dateB.localeCompare(dateA);
        });
    },

    getById(patientId, recordId) {

        return this.getAll(patientId).find(
            record => record.id === recordId
        ) ?? null;
    },

    create(patientId, data) {

        this.validatePatient(patientId);

        const record = new Glucose({
            ...data,
            patientId
        });

        const records = this.getAll(patientId);

        records.push(record);

        StorageService.setPatientData(
            patientId,
            "glucose",
            records
        );

        return record;
    },

    update(patientId, recordId, changes) {

        this.validatePatient(patientId);

        const records = this.getAll(patientId);

        const index = records.findIndex(
            record => record.id === recordId
        );

        if (index === -1) {
            throw new Error("Medición no encontrada.");
        }

        const updated = new Glucose({
            ...records[index],
            ...changes,
            id: recordId,
            patientId,
            createdAt: records[index].createdAt
        });

        records[index] = updated;

        StorageService.setPatientData(
            patientId,
            "glucose",
            records
        );

        return updated;
    },

    delete(patientId, recordId) {

        this.validatePatient(patientId);

        const records = this.getAll(patientId);

        const filtered = records.filter(
            record => record.id !== recordId
        );

        if (filtered.length === records.length) {
            throw new Error("Medición no encontrada.");
        }

        StorageService.setPatientData(
            patientId,
            "glucose",
            filtered
        );

        return true;
    },

    getByDateRange(patientId, startDate, endDate) {

        return this.getAll(patientId).filter(record => {

            return (
                record.date >= startDate &&
                record.date <= endDate
            );
        });
    },

    getStatistics(patientId) {

        const records = this.getAll(patientId);

        if (!records.length) {
            return {
                count: 0,
                average: null,
                minimum: null,
                maximum: null,
                latest: null
            };
        }

        const values = records.map(record => record.value);

        const sum = values.reduce(
            (total, value) => total + value,
            0
        );

        return {
            count: records.length,
            average: Math.round(sum / values.length),
            minimum: Math.min(...values),
            maximum: Math.max(...values),
            latest: records[0]
        };
    },

    getTargetStatus(patientId, record) {

        const settings = PatientService.getSettings(patientId);

        let target = null;

        if (record.moment === "fasting") {
            target = settings.glucose.fasting;
        }

        if (
            ["post_breakfast", "post_lunch", "post_dinner"]
                .includes(record.moment)
        ) {
            target = settings.glucose.postMeal;
        }

        if (
            ["pre_lunch", "pre_dinner"].includes(record.moment)
        ) {
            target = settings.glucose.beforeMeal ?? null;
        }

        if (!target) {
            return {
                status: "unconfigured",
                label: "Sin meta configurada"
            };
        }

        if (record.value < target.min) {
            return {
                status: "below",
                label: "Por debajo de la meta"
            };
        }

        if (record.value > target.max) {
            return {
                status: "above",
                label: "Por encima de la meta"
            };
        }

        return {
            status: "within",
            label: "Dentro de la meta"
        };
    }
};
