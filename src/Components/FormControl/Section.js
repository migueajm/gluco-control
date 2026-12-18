import FormControl from "./FormControl.js";

export default class Section extends FormControl {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = document.createElement("div");
		input.setAttribute("style", "margin: 0.5rem 0; font-weight: bold;");
		const translationKey = this.props.labelKey;
		const text = translationKey
			? this.t(translationKey)
			: this.props.label;
		input.innerHTML = text;
		input.id = this.props.id;
		input.hidden = this.props.hidden;
		return input;
	}
}