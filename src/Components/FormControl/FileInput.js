import FormControl from "./FormControl.js";

export default class FileInput extends FormControl {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = document.createElement("input");
		input.type = "file";
		input.className = "form-control";
		return input;
	}
	applyAttributes() {
		super.applyAttributes();
		if (this.props.accept)
			this.control.accept = this.props.accept;
		if (this.props.multiple)
			this.control.multiple = true;
	}
	value() {
		return this.control.files;
	}
	clear() {
		this.control.value = "";
		return this;
	}
}