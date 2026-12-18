import FormControl from "./FormControl.js";

export default class Checkbox extends FormControl {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = document.createElement("input");
		input.type = "checkbox";
		input.className = "form-check-input";
		return input;
	}
	mount() {
		this.element.classList.add("form-check");
		super.mount();
		if (this.labelElement) {
			this.labelElement.classList.remove("form-label");
			this.labelElement.classList.add("form-check-label");
			this.labelElement.prepend(this.control);
		}
		return this.element;
	}
	value(value) {
		if (value === undefined)
			return this.control.checked;
		this.control.checked = !!value;
		return this;
	}
}
