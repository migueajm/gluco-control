
const PREFIX = "glucocontrol:v1";

export const StorageService = {

    get(key, fallback = null) {

        try {

            const value = localStorage.getItem(
                `${PREFIX}:${key}`
            );

            return value === null
                ? fallback
                : JSON.parse(value);

        } catch (error) {

            console.error("Storage get error:", error);

            throw new Error(
                "No fue posible leer los datos almacenados."
            );
        }
    },

    set(key, value) {

        try {

            const serialized = JSON.stringify(value);

            localStorage.setItem(
                `${PREFIX}:${key}`,
                serialized
            );

            return true;

        } catch (error) {

            console.error("Storage set error:", error);

            if (
                error.name === "QuotaExceededError" ||
                error.name === "NS_ERROR_DOM_QUOTA_REACHED"
            ) {
                throw new Error(
                    "Se ha alcanzado el límite de almacenamiento."
                );
            }

            throw new Error(
                "No fue posible guardar los datos."
            );
        }
    },

    remove(key) {

        localStorage.removeItem(
            `${PREFIX}:${key}`
        );
    },

    patientKey(patientId, collection) {

        return `patient:${patientId}:${collection}`;
    },

    getPatientData(patientId, collection, fallback = []) {

        return this.get(
            this.patientKey(patientId, collection),
            fallback
        );
    },

    setPatientData(patientId, collection, data) {

        return this.set(
            this.patientKey(patientId, collection),
            data
        );
    },

    removePatientData(patientId, collection) {

        this.remove(
            this.patientKey(patientId, collection)
        );
    }
};
