export default class BloodPressureGoalModel {
	constructor(data = {}) { Object.assign(this, { id: null, patientId: null, systolicMin: null, systolicMax: null, diastolicMin: null, diastolicMax: null, pulseMin: null, pulseMax: null, active: true, effectiveFrom: null }, data); }
}
