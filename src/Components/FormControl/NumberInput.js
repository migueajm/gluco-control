import TextInput from "./TextInput.js";

export default class NumberInput extends TextInput {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = super.createControl();
		input.type = "number";
		return input;
	}
	applyAttributes() {
		super.applyAttributes();
		if (this.props.min !== undefined)
			this.control.min = this.props.min;
		if (this.props.max !== undefined)
			this.control.max = this.props.max;
		if (this.props.step !== undefined)
			this.control.step = this.props.step;
	}
	value(value) {
		if (value === undefined) {
			return this.control.value === ""
				? null
				: Number(this.control.value);
		}
		this.control.value = value;
		return this;
	}
}