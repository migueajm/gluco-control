// js/services/pressure.service.js

import { StorageService } from "./storage.service.js";
import { PatientService } from "./patient.service.js";
import { Pressure } from "../models/pressure.model.js";

export class PressureService {
  static validatePatient(patientId) {
    if (!patientId) {
      throw new Error("No hay un paciente seleccionado.");
    }

    const patient = PatientService.getById(patientId);

    if (!patient) {
      throw new Error("El paciente no existe.");
    }

    return patient;
  }

  static getAll(patientId) {
    this.validatePatient(patientId);

    return StorageService
      .getPatientData(patientId, "pressure", [])
      .sort((a, b) => {
        const dateA = `${a.date}T${a.time}`;
        const dateB = `${b.date}T${b.time}`;
        return dateB.localeCompare(dateA);
      });
  }

  static getById(patientId, id) {
    return this.getAll(patientId).find(record => record.id === id) || null;
  }

  static create(patientId, data) {
    this.validatePatient(patientId);

    const record = new Pressure({
      ...data,
      patientId
    });

    const validation = record.validate();

    if (!validation.valid) {
      throw new Error(validation.errors.join("\n"));
    }

    const records = this.getAll(patientId);
    records.push(record.toJSON());

    StorageService.setPatientData(patientId, "pressure", records);

    return record.toJSON();
  }

  static update(patientId, id, data) {
    this.validatePatient(patientId);

    const records = this.getAll(patientId);
    const index = records.findIndex(record => record.id === id);

    if (index === -1) {
      throw new Error("La medición no fue encontrada.");
    }

    const updated = new Pressure({
      ...records[index],
      ...data,
      id,
      patientId,
      createdAt: records[index].createdAt,
      updatedAt: new Date().toISOString()
    });

    const validation = updated.validate();

    if (!validation.valid) {
      throw new Error(validation.errors.join("\n"));
    }

    records[index] = updated.toJSON();

    StorageService.setPatientData(patientId, "pressure", records);

    return records[index];
  }

  static delete(patientId, id) {
    this.validatePatient(patientId);

    const records = this.getAll(patientId);
    const filtered = records.filter(record => record.id !== id);

    if (filtered.length === records.length) {
      throw new Error("La medición no fue encontrada.");
    }

    StorageService.setPatientData(patientId, "pressure", filtered);

    return true;
  }

  static getByDateRange(patientId, startDate, endDate) {
    return this.getAll(patientId).filter(record =>
      record.date >= startDate && record.date <= endDate
    );
  }

  static getStatistics(patientId) {
    const records = this.getAll(patientId);

    if (!records.length) {
      return {
        count: 0,
        averageSystolic: 0,
        averageDiastolic: 0,
        averagePulse: null,
        latest: null
      };
    }

    const average = values =>
      Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);

    const pulseValues = records
      .map(record => record.pulse)
      .filter(value => Number.isFinite(value));

    return {
      count: records.length,
      averageSystolic: average(records.map(record => record.systolic)),
      averageDiastolic: average(records.map(record => record.diastolic)),
      averagePulse: pulseValues.length ? average(pulseValues) : null,
      latest: records[0]
    };
  }

  static getTargetStatus(patientId, record) {
    const settings = PatientService.getSettings(patientId);
    const target = settings.bloodPressure;

    if (
      !target ||
      !Number.isFinite(Number(target.systolicMax)) ||
      !Number.isFinite(Number(target.diastolicMax))
    ) {
      return {
        status: "unconfigured",
        label: "Sin meta configurada"
      };
    }

    const aboveTarget =
      record.systolic > Number(target.systolicMax) ||
      record.diastolic > Number(target.diastolicMax);

    return aboveTarget
      ? { status: "above", label: "Sobre la meta configurada" }
      : { status: "within", label: "Dentro de la meta configurada" };
  }
}