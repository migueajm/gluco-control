import TextInput from "./TextInput.js";

export default class EmailInput extends TextInput {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = super.createControl();
		input.type = "email";
		input.autocomplete = "email";
		return input;
	}
}