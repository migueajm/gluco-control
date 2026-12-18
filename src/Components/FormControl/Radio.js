import Checkbox from "./Checkbox.js";

export default class Radio extends Checkbox {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = document.createElement("input");
		input.type = "radio";
		input.className = "form-check-input";
		return input;
	}
}