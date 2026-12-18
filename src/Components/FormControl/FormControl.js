import Component from "../../Core/Component.js";

export default class FormControl extends Component {
	constructor(container, name, props = {}) {
		super(container, "div");
		if(props.hidden) {
			this.element.hidden = true;
		}
		this.name = name;
		this.props = props;
		this.control = null;
		this.labelElement = null;
		this.feedbackElement = null;
		this.addClass(
			...(props.parentClass ?? "col-12").split(" ")
		);
	}
	/**
	 * Debe ser implementado por la clase hija.
	 */
	createControl() {
		throw new Error("createControl() must be implemented.");
	}
	mount() {
		this.control = this.createControl();
		if(this.props.type === 'section') {
			this.append(this.control);
			return this.element;
		}
		this.createLabel();
		this.applyAttributes();
		this.applyEvents();
		this.createFeedback();
		if (this.labelElement) {
			this.append(this.labelElement);
		}
		this.append(this.control);
		if (this.feedbackElement) {
			this.append(this.feedbackElement);
		}
		return this.element;
	}
	createLabel() {
		if(this.props.type === 'button') return;
		const translationKey = this.props.labelKey;
		const text = translationKey
			? this.t(translationKey)
			: this.props.label;
		if (!text) return;
		const label = document.createElement("label");
		label.className = "form-label";
		label.htmlFor = this.props.id ?? this.name;
		const textNode = document.createTextNode(text);
		label.appendChild(textNode);
		if (translationKey) {
			this.events.on(
				"language.changed",
				() => {
					textNode.nodeValue = this.t(translationKey);
				}
			);
		}
		if (this.props.required) {
			const span = document.createElement("span");
			span.className = "text-danger ms-1";
			span.textContent = "*";
			label.appendChild(span);
		}
		this.labelElement = label;
	}
	createFeedback() {
		this.feedbackElement = document.createElement("div");
		this.feedbackElement.className = "invalid-feedback";
	}
	applyAttributes() {
		const c = this.control;
		c.id = this.props.id ?? this.name;
		c.name = this.name;
		c.required = !!this.props.required;
		c.disabled = !!this.props.disabled;
		c.hidden = !!this.props.hidden;
		c.readOnly = !!this.props.readonly;
		for (const attribute of ["minlength", "maxlength", "pattern"]) {
			const value = this.props[attribute];
			if (value !== undefined) c.setAttribute(attribute, value);
		}
		if (this.props.validationKeys) {
			c.dataset.validationKeys = JSON.stringify(this.props.validationKeys);
		}
		if (this.props.class) {
			c.classList.add(
				...this.props.class.split(" ")
			);
		}
		if (this.props.placeholder) {
			c.placeholder =
				this.props.placeholder;
		}
		if (this.props.value !== undefined) {
			this.value(this.props.value);
		}
		if (this.props.readonly) {
			c.readOnly = true;
		}
		if (this.props.autocomplete) {
			c.autocomplete =
				this.props.autocomplete;
		}
		if (this.props.style) {
			c.style.cssText =
				this.props.style;
		}
		if(this.props.multiple) {
			c.multiple = true;
		}
		if (this.props.dataset) {
			Object.entries(this.props.dataset)
				.forEach(([key, value]) => {
					c.dataset[key] = value;
				});
		}
	}
	applyEvents() {
		if (!this.props.events) return;
		Object.entries(this.props.events)
			.forEach(([event, callback]) => {
				if (typeof callback === "function") {
					this.control.addEventListener(
						event,
						callback
					);
				}
			});
	}
	value(value) {
		if (value === undefined) {
			return this.control.value;
		}
		this.control.value = value;
		return this;
	}
	enable() {
		this.control.disabled = false;
		return this;
	}

	disable() {
		this.control.disabled = true;
		return this;
	}
	show() {
		this.element.hidden = false;
		return this;
	}
	hide() {
		this.element.hidden = true;
		return this;
	}
	required(state = true) {
		this.control.required = state;
		return this;
	}
	focus() {
		this.control.focus();
		return this;
	}
	clear() {
		this.value("");
		return this;
	}
	error(message = "") {
		this.control.classList.remove("is-valid");
		this.control.classList.add("is-invalid");
		this.feedbackElement.textContent = message;
		return this;
	}
	clearError() {
		this.control.classList.remove(
			"is-valid",
			"is-invalid"
		);
		this.feedbackElement.textContent = "";
		return this;
	}
	success() {
		this.control.classList.remove("is-invalid");
		this.control.classList.add("is-valid");
		return this;
	}
	resetValidation() {
		this.control.classList.remove(
			"is-valid",
			"is-invalid"
		);
		this.feedbackElement.textContent = "";
		return this;
	}
	validate() {
		return this.control.checkValidity();
	}
	on(event, callback) {
		this.control.addEventListener(
			event,
			callback
		);
		return this;
	}
}
