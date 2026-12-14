// js/models/pressure.model.js

export class Pressure {
  constructor({
    id = crypto.randomUUID(),
    patientId,
    systolic,
    diastolic,
    pulse = null,
    date,
    time,
    notes = "",
    createdAt = new Date().toISOString(),
    updatedAt = new Date().toISOString()
  }) {
    this.id = id;
    this.patientId = patientId;
    this.systolic = Number(systolic);
    this.diastolic = Number(diastolic);
    this.pulse = pulse === "" || pulse === null || pulse === undefined
      ? null
      : Number(pulse);
    this.date = date;
    this.time = time;
    this.notes = String(notes).trim();
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  validate() {
    const errors = [];

    if (!this.patientId) errors.push("El paciente es obligatorio.");

    if (!Number.isInteger(this.systolic) ||
        this.systolic < 50 || this.systolic > 300) {
      errors.push("La presión sistólica debe estar entre 50 y 300 mmHg.");
    }

    if (!Number.isInteger(this.diastolic) ||
        this.diastolic < 30 || this.diastolic > 200) {
      errors.push("La presión diastólica debe estar entre 30 y 200 mmHg.");
    }

    if (
      Number.isInteger(this.systolic) &&
      Number.isInteger(this.diastolic) &&
      this.diastolic >= this.systolic
    ) {
      errors.push("La presión diastólica debe ser menor que la sistólica.");
    }

    if (
      this.pulse !== null &&
      (!Number.isInteger(this.pulse) || this.pulse < 30 || this.pulse > 220)
    ) {
      errors.push("El pulso debe estar entre 30 y 220 lpm.");
    }

    if (!this.isValidDate()) {
      errors.push("La fecha no es válida o es futura.");
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(this.time)) {
      errors.push("La hora no es válida.");
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  isValidDate() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.date || "")) return false;

    const [year, month, day] = this.date.split("-").map(Number);
    const selected = new Date(year, month - 1, day);
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return (
      selected.getFullYear() === year &&
      selected.getMonth() === month - 1 &&
      selected.getDate() === day &&
      selected <= today
    );
  }

  toJSON() {
    return {
      id: this.id,
      patientId: this.patientId,
      systolic: this.systolic,
      diastolic: this.diastolic,
      pulse: this.pulse,
      date: this.date,
      time: this.time,
      notes: this.notes,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}