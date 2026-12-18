export default class BloodPressureMeasurementModel {
	constructor(data = {}) { Object.assign(this, { id: null, patientId: null, date: "", time: "", systolic: null, diastolic: null, pulse: null, goalId: null, goalSnapshot: null, arm: "", position: "", timeOfDay: "", conditions: "", notes: "", createdAt: null, updatedAt: null }, data); }
}
