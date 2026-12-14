import { Crypto } from "../utils/crypto.utils.js";

export class Patient {

    constructor(data = {}) {

        const now = new Date().toISOString();

        const name = String(data.name ?? "").trim();

        if (name.length < 3) {
            throw new Error(
                "El nombre debe tener al menos 3 caracteres."
            );
        }

        if (data.birthDate) {
            const date = new Date(`${data.birthDate}T00:00:00`);

            if (
                Number.isNaN(date.getTime()) ||
                date > new Date()
            ) {
                throw new Error("La fecha de nacimiento no es válida.");
            }
        }

        this.id = data.id ?? Crypto.uuid();
        this.name = name;
        this.birthDate = data.birthDate ?? "";
        this.gender = data.gender ?? "";
        this.phone = data.phone ?? "";
        this.notes = data.notes ?? "";
        this.active = data.active ?? true;
        this.createdAt = data.createdAt ?? now;
        this.updatedAt = now;
    }
}
