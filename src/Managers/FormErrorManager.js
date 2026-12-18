import { HtmlElementExpectedError } from "../Error/html_element_expected_error.js";
import { FormError } from "../Error/form_error.js";

export default class FormErrorManager {
	constructor(form) {
		if (typeof form === "string") {
			form = document.getElementById(form);
		}
		if (!(form instanceof HTMLFormElement)) {
			throw new HtmlElementExpectedError(
				"An HTMLFormElement was expected."
			);
		}
		this.form = form;
		this.bindEvents();
	}
	bindEvents() {
		this.form.addEventListener("input", e => {
			this.clearError(e.target.name);
		});
		this.form.addEventListener("change", e => {
			this.clearError(e.target.name);
		});
	}
	field(name) {
		let field = this.form.querySelector(
			`[name="${name}"]`
		);
		if (field)
			return field;
		if (this.form.name) {
			field = this.form.querySelector(
				`[name="${this.form.name}[${name}]"]`
			);
		}
		return field;
	}
	showError(name, message) {
		const field = this.field(name);
		if (!field) {
			throw new FormError(
				name,
				`Field "${name}" was not found.`
			);
		}
		this.clearError(name);
		field.classList.add("is-invalid");
		let feedback = field.parentElement.querySelector(
			".invalid-feedback"
		);
		if (!feedback) {
			feedback = document.createElement("div");
			feedback.className = "invalid-feedback";
			field.parentElement.appendChild(feedback);
		}
		feedback.textContent = message;
		field.focus();
		return this;
	}
	clearError(name) {
		const field = this.field(name);
		if (!field)
			return this;
		field.classList.remove(
			"is-invalid",
			"is-valid"
		);
		const feedback = field.parentElement.querySelector(
			".invalid-feedback"
		);
		if (feedback) {
			feedback.textContent = "";
		}
		return this;
	}
	clearAll() {
		this.form
			.querySelectorAll(".is-invalid,.is-valid")
			.forEach(field => {
				field.classList.remove(
					"is-invalid",
					"is-valid"
				);
			});
		this.form
			.querySelectorAll(".invalid-feedback")
			.forEach(feedback => {
				feedback.textContent = "";
			});
		return this;
	}
	setErrors(errors = {}) {
		this.clearAll();
		Object.entries(errors)
			.forEach(([field, message]) => {
				this.showError(
					field,
					message
				);
			});
		return this;
	}
}