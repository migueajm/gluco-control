
export const ValidationUtils = {

    required(value, message = "Este campo es obligatorio.") {

        if (value === null || value === undefined || !String(value).trim()) {
            throw new Error(message);
        }

        return true;
    },

    number(value, field, min = 0, max = 1000) {

        const number = Number(value);

        if (
            value === "" ||
            !Number.isFinite(number) ||
            number < min ||
            number > max
        ) {
            throw new Error(`${field} no tiene un valor válido.`);
        }

        return number;
    },

    date(value) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            throw new Error("La fecha no es válida.");
        }

        const date = new Date(`${value}T00:00:00`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== value
        ) {
            throw new Error("La fecha no es válida.");
        }

        return true;
    }
};
