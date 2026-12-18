export default class PatientModel {
	constructor(data = {}) {
		Object.assign(this, { id: null, firstName: "", lastName: "", birthDate: null, sex: "", weight: null, height: null, diabetesType: "", notes: "", active: true, createdAt: null, updatedAt: null }, data);
	}
	get fullName() { return [this.firstName, this.lastName].filter(Boolean).join(" "); }
	get age() {
		if (!this.birthDate) return null;
		const birth = new Date(`${this.birthDate}T00:00:00`), today = new Date();
		let age = today.getFullYear() - birth.getFullYear();
		if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--;
		return age >= 0 ? age : null;
	}
}
