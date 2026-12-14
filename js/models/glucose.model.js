
export const GLUCOSE_MOMENTS = {
    fasting: "En ayuno",
    post_breakfast: "2 horas después del desayuno",
    pre_lunch: "Antes del almuerzo",
    post_lunch: "2 horas después del almuerzo",
    pre_dinner: "Antes de la cena",
    post_dinner: "2 horas después de la cena"
};

export class Glucose {

    constructor(data = {}) {

        const now = new Date().toISOString();

        const value = Number(data.value);

        if (!data.patientId) {
            throw new Error("El paciente es obligatorio.");
        }

        if (
            !Number.isFinite(value) ||
            value < 20 ||
            value > 1000
        ) {
            throw new Error(
                "La glucosa debe estar entre 20 y 1000 mg/dL."
            );
        }

        if (!GLUCOSE_MOMENTS[data.moment]) {
            throw new Error("El momento de medición no es válido.");
        }

        if (!this.isValidDate(data.date)) {
            throw new Error("La fecha de medición no es válida.");
        }

        if (!this.isValidTime(data.time)) {
            throw new Error("La hora de medición no es válida.");
        }

        this.id = data.id ?? crypto.randomUUID();

        this.patientId = data.patientId;

        this.value = value;

        this.moment = data.moment;

        this.date = data.date;

        this.time = data.time;

        this.notes = String(data.notes ?? "").trim();

        this.createdAt = data.createdAt ?? now;

        this.updatedAt = now;
    }

    isValidDate(value) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) {
            return false;
        }

        const date = new Date(`${value}T00:00:00`);

        return (
            !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value &&
            date <= new Date(
                `${new Date().getFullYear() + 1}-01-01T00:00:00`
            )
        );
    }

    isValidTime(value) {

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value ?? "")) {
            return false;
        }

        return true;
    }
}
