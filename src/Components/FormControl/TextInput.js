import FormControl from "./FormControl.js";

export default class TextInput extends FormControl {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = document.createElement("input");
		input.type = this.props.type ?? "text";
		input.className = "form-control";
		return input;
	}
}