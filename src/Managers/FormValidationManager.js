export default class FormValidationManager {
	constructor(translator, events, root = document) {
		this.translator = translator;
		this.root = root;
		this.messages = new WeakMap();
		this.onInvalid = event => this.update(event.target);
		this.onInput = event => this.clear(event.target);
		this.onReset = event => {
			Array.from(event.target.elements ?? []).forEach(field => this.clear(field));
		};
		root.addEventListener("invalid", this.onInvalid, true);
		root.addEventListener("input", this.onInput, true);
		root.addEventListener("change", this.onInput, true);
		root.addEventListener("reset", this.onReset, true);
		this.unsubscribeLanguage = events.on("language.changed", () => {
			root.querySelectorAll("input, select, textarea").forEach(field => {
				if (this.messages.has(field)) this.update(field);
			});
		});
	}
	clear(field) {
		if (!this.messages.has(field)) return;
		// Do not overwrite a custom error installed by another validator.
		if (field.validationMessage === this.messages.get(field)) field.setCustomValidity("");
		this.messages.delete(field);
	}
	update(field) {
		if (!field.validity || typeof field.setCustomValidity !== "function") return;
		this.clear(field);
		if (!field.willValidate || field.validity.customError) return;
		const rules = [
			["badInput", "validationBadInput"],
			["valueMissing", field.type === "checkbox" ? "validationChecked" : "validationRequired"],
			["typeMismatch", field.type === "email" ? "validationEmail" : "validationUrl"],
			["tooShort", "validationTooShort"],
			["tooLong", "validationTooLong"],
			["rangeUnderflow", "validationMin"],
			["rangeOverflow", "validationMax"],
			["stepMismatch", "validationStep"],
			["patternMismatch", "validationPattern"],
		];
		const rule = rules.find(([flag]) => field.validity[flag]);
		if (!rule) return;
		let overrides = {};
		try { overrides = JSON.parse(field.dataset.validationKeys ?? "{}"); } catch { /* Use default messages. */ }
		const template = this.translator.get(overrides?.[rule[0]] ?? rule[1]);
		const values = {
			min: field.min, max: field.max, step: field.step,
			minLength: field.minLength, maxLength: field.maxLength,
			length: field.value.length,
		};
		const message = template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
		field.setCustomValidity(message);
		this.messages.set(field, message);
	}
	destroy() {
		this.root.querySelectorAll("input, select, textarea").forEach(field => this.clear(field));
		this.root.removeEventListener("invalid", this.onInvalid, true);
		this.root.removeEventListener("input", this.onInput, true);
		this.root.removeEventListener("change", this.onInput, true);
		this.root.removeEventListener("reset", this.onReset, true);
		this.unsubscribeLanguage?.();
	}
}
