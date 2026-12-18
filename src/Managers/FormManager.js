import { HtmlElementExpectedError } from "../Error/html_element_expected_error.js";
import { ObjectExpectedError } from "../Error/object_expected_error.js";

export default class FormManager {
	constructor(form) {
		if (typeof form === "string") {
			form = document.getElementById(form);
		}
		if (!(form instanceof HTMLFormElement)) {
			throw new HtmlElementExpectedError(typeof form);
		}
		this.form = form;
	}
	field(name) {
		return this.form.querySelector(`[name="${name}"]`);
	}
	fields() {
		return [...this.form.elements];
	}
	setData(data = {}) {
		if (typeof data !== "object") {
			throw new ObjectExpectedError(typeof data);
		}
		Object.entries(data).forEach(([key, value]) => {
			const field = this.field(key);
			if (!field) return;
			switch (field.type) {
				case "select-multiple": {
					const values = new Set(
						(value == null || value === ""
							? []
							: Array.isArray(value) ? value : String(value).split(",")
						).map(value => String(value).trim())
					);
					Array.from(field.options).forEach(option => {
						option.selected = values.has(option.value);
					});
					field.dispatchEvent(new Event("change", { bubbles: true }));
					break;
				}
				case "checkbox":
					field.checked = Boolean(value);
					break;
				case "radio":
					const radio = this.form.querySelector(
						`input[type="radio"][name="${key}"][value="${value}"]`
					);
					if (radio) {
						radio.checked = true;
					}
					break;
				case "file":
					break;
				default:
					field.value = value ?? "";
			}
		});
		return this;
	}
	getData() {
		const data = {};
		this.fields().forEach(field => {
			if (!field.name) return;
			switch (field.type) {
				case "select-multiple":
					data[field.name] = Array.from(field.selectedOptions, option => option.value).join(",");
					break;
				case "checkbox":
					data[field.name] = field.checked;
					break;
				case "radio":
					if (field.checked) {
						data[field.name] = field.value;
					}
					break;
				case "file":
					data[field.name] =
						field.multiple
							? [...field.files]
							: field.files[0] ?? null;
					break;
				case "number":
					data[field.name] =
						field.value === ""
							? null
							: Number(field.value);
					break;
				default:
					data[field.name] =
						field.value === ""
							? null
							: field.value;
			}
		});
		return data;
	}
	getFormData() {
		return new FormData(this.form);
	}
	reset() {
		this.form.reset();
		return this;
	}
	clear() {
		this.fields().forEach(field => {
			switch (field.type) {
				case "checkbox":
				case "radio":
					field.checked = false;
					break;
				case "file":
					field.value = "";
					break;
				default:
					field.value = "";
			}
		});
		return this;
	}
	validate() {
		return this.form.reportValidity();
	}
	isValid() {
		return this.form.checkValidity();
	}
}
