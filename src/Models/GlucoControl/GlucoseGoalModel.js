export default class GlucoseGoalModel {
	constructor(data = {}) { Object.assign(this, { id: null, patientId: null, name: "", type: "fasting", min: null, max: null, unit: "mg/dL", description: "", active: true, effectiveFrom: null }, data); }
}
