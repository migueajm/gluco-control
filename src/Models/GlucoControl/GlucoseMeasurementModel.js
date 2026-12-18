export default class GlucoseMeasurementModel {
	constructor(data = {}) { Object.assign(this, { id: null, patientId: null, date: "", time: "", value: null, type: "fasting", goalId: null, goalSnapshot: null, notes: "", createdAt: null, updatedAt: null }, data); }
}
