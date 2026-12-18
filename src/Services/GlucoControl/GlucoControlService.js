import GlucoControlStore from "./GlucoControlStore.js";
import StatisticsService from "./StatisticsService.js";
import GlucoseMeasurementModel from "../../Models/GlucoControl/GlucoseMeasurementModel.js";
import BloodPressureMeasurementModel from "../../Models/GlucoControl/BloodPressureMeasurementModel.js";

/** Domain service exposing patient-scoped operations to pages/controllers. */
export default class GlucoControlService {
	constructor(repository = new GlucoControlStore()) { this.repository = repository; }
	all(collection) { return this.repository.all(collection); }
	find(collection, id) { return this.repository.find(collection, id); }
	save(collection, record) { return this.repository.save(collection, record); }
	remove(collection, id) { return this.repository.remove(collection, id); }
	backup() { return this.repository.backup(); }
	clearAll() { return this.repository.clearAll(); }
	restore(data) { return this.repository.restore(data); }
	mergeBackup(data, strategy) { return this.repository.mergeBackup(data, strategy); }
	getPreference(key, fallback = null) { return this.repository.getPreference(key, fallback); }
	setPreference(key, value) { return this.repository.setPreference(key, value); }
	glucoseResult(measurement, goals) { return StatisticsService.glucoseResult(measurement, goals); }
	bloodPressureResult(measurement, goals) { return StatisticsService.bloodPressureResult(measurement, goals); }
	summarize(values) { return StatisticsService.summarize(values); }
	compliance(results) { return StatisticsService.compliance(results); }
	saveGlucose(data) {
		const previous = data.id ? this.find("glucose", data.id) : null;
		const goals = this.all("glucoseGoals").filter(item => item.patientId === data.patientId && item.active !== false && (!item.effectiveFrom || item.effectiveFrom <= data.date));
		const selectedGoal = data.goalId ? goals.find(item => item.id === data.goalId) : null;
		if (data.goalId && !selectedGoal) throw new Error("La meta seleccionada no está vigente para la fecha de esta medición.");
		const goal = selectedGoal ?? (!previous ? goals.filter(item => item.type === data.type).sort((a, b) => String(b.effectiveFrom ?? "").localeCompare(String(a.effectiveFrom ?? "")))[0] : null);
		const keepPrevious = previous && (!goal || goal.id === previous.goalId);
		const goalSnapshot = keepPrevious ? previous.goalSnapshot : goal ? { id: goal.id, name: goal.name, type: goal.type, min: goal.min, max: goal.max, unit: goal.unit, effectiveFrom: goal.effectiveFrom } : null;
		return this.save("glucose", new GlucoseMeasurementModel({ ...data, goalId: keepPrevious ? previous.goalId : goal?.id ?? null, goalSnapshot }));
	}
	saveBloodPressure(data) {
		const previous = data.id ? this.find("bloodPressure", data.id) : null;
		const goals = this.all("bloodPressureGoals").filter(item => item.patientId === data.patientId && item.active !== false && (!item.effectiveFrom || item.effectiveFrom <= data.date));
		const selectedGoal = data.goalId ? goals.find(item => item.id === data.goalId) : null;
		if (data.goalId && !selectedGoal) throw new Error("La meta seleccionada no está vigente para la fecha de esta medición.");
		const goal = selectedGoal ?? (!previous ? goals.sort((a, b) => String(b.effectiveFrom ?? "").localeCompare(String(a.effectiveFrom ?? "")))[0] : null);
		const keepPrevious = previous && (!goal || goal.id === previous.goalId);
		const goalSnapshot = keepPrevious ? previous.goalSnapshot : goal ? { ...goal } : null;
		return this.save("bloodPressure", new BloodPressureMeasurementModel({ ...data, goalId: keepPrevious ? previous.goalId : goal?.id ?? null, goalSnapshot }));
	}
	patientHistory(patientId, { from = "", to = "", type = "" } = {}) {
		const matches = row => row.patientId === patientId && (!from || row.date >= from) && (!to || row.date <= to);
		const glucose = this.all("glucose").filter(row => matches(row) && (!type || row.type === type));
		const bloodPressure = this.all("bloodPressure").filter(matches);
		const recent = (a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
		return { glucose: glucose.sort(recent), bloodPressure: bloodPressure.sort(recent) };
	}
}
