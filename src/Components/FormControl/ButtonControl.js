import Button from "../Button.js";
import FormControl from "./FormControl.js";

export default class ButtonControl extends FormControl {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = new Button(this.container, this.props.labelKey ?? "", "light");
		input
			.attr("type", "button")
			.id(this.props.id ?? this.name)
			.attr("style", 'position: relative; top: 1.9rem')
		if (!this.props.labelKey) {
			input.text(this.props.label ?? this.name);
		}
		return input.mount();
	}
}
