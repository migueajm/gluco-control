import FormControl from "./FormControl.js";

export default class Textarea extends FormControl {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const textarea = document.createElement("textarea");
		textarea.className = "form-control";
		return textarea;
	}

	applyAttributes() {
		super.applyAttributes();
		if (this.props.rows)
			this.control.rows = this.props.rows;
		if (this.props.cols)
			this.control.cols = this.props.cols;
	}
}