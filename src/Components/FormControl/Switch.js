import Checkbox from "./Checkbox.js";

export default class Switch extends Checkbox {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	mount() {
		super.mount();
		this.element.classList.add("form-switch");
		this.control.setAttribute("role", "switch");
		return this.element;
	}
}