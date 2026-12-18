import TextInput from "./TextInput.js";
import Component from "../../Core/Component.js";
import Icon from "../Icon.js";

export default class PasswordInput extends TextInput {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const input = super.createControl();
		input.type = "password";
		return input;
	}
	mount() {
		const element = super.mount();
		if (this.visibilityButton) return element;
		const wrapper = new Component(this.container, 'div', 'password-input-wrapper');
		this.control.replaceWith(wrapper.mount());
		this.visibilityIcon = new Icon(this.container, 'bi-eye');
		this.visibilityButton = new Component(this.container, 'button', 'password-visibility-toggle')
			.attr('type', 'button')
			.attr('aria-controls', this.control.id)
			.attr('aria-pressed', 'false')
			.append(this.visibilityIcon)
			.on('click', () => this.toggleVisibility());
		wrapper.append(this.control, this.visibilityButton);
		this.updateAccessibility(false);
		this.events.on('language.changed', () => this.updateAccessibility(this.control.type === 'text'));
		return element;
	}
	toggleVisibility() {
		const visible = this.control.type === 'password';
		this.control.type = visible ? 'text' : 'password';
		this.visibilityIcon.setClass(visible ? 'bi-eye-slash' : 'bi-eye');
		this.visibilityButton.attr('aria-pressed', String(visible));
		this.updateAccessibility(visible);
		this.control.focus({preventScroll: true});
	}
	updateAccessibility(visible) {
		const text = this.t(visible ? 'hidePassword' : 'showPassword');
		this.visibilityButton?.attr('aria-label', text).attr('title', text);
	}
}
