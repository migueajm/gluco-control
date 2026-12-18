import FormControl from "./FormControl.js";

export default class Select extends FormControl {
	constructor(container, name, props = {}) {
		super(container, name, props);
	}
	createControl() {
		const select = document.createElement("select");
		select.className = "form-select";
		select.multiple = !!this.props.multiple;
		return select;
	}
	mount() {
		super.mount();
		if (this.props.multiple) {
			this.control.classList.add("visually-hidden");
			this.control.tabIndex = -1;
			this.checkboxList = document.createElement("div");
			this.checkboxList.className = "border rounded p-2";
			this.checkboxList.style.maxHeight = "9.5rem";
			this.checkboxList.style.overflowY = "auto";
			this.checkboxList.setAttribute("role", "group");
			if (this.labelElement) {
				this.labelElement.id = `${this.control.id}-label`;
				this.checkboxList.setAttribute("aria-labelledby", this.labelElement.id);
			}
			this.control.after(this.checkboxList);
			this.renderCheckboxes();
			this.control.addEventListener("change", () => this.syncCheckboxes());
			this.control.addEventListener("invalid", () => {
				this.checkboxList.querySelector("input:not(:disabled)")?.focus();
			});
		}
		return this.element;
	}
	renderCheckboxes() {
		if (!this.checkboxList) return;
		this.checkboxList.replaceChildren();
		Array.from(this.control.options).forEach(option => {
			const label = document.createElement("label");
			label.className = "form-check d-block mb-1";
			const checkbox = document.createElement("input");
			checkbox.type = "checkbox";
			checkbox.className = "form-check-input";
			checkbox.value = option.value;
			checkbox.defaultChecked = option.defaultSelected;
			checkbox.addEventListener("change", () => {
				option.selected = checkbox.checked;
				this.control.dispatchEvent(new Event("input", { bubbles: true }));
				this.control.dispatchEvent(new Event("change", { bubbles: true }));
			});
			const text = document.createElement("span");
			text.className = "form-check-label";
			text.textContent = option.textContent;
			label.append(checkbox, text);
			this.checkboxList.appendChild(label);
		});
		this.syncCheckboxes();
	}
	syncCheckboxes() {
		this.checkboxList?.querySelectorAll("input").forEach((checkbox, index) => {
			const option = this.control.options[index];
			checkbox.checked = option.selected;
			checkbox.disabled = this.control.disabled || option.disabled;
		});
	}
	value(value) {
		if (!this.props.multiple) return super.value(value);
		if (value === undefined) {
			return Array.from(this.control.selectedOptions, option => option.value).join(",");
		}
		const values = (value == null || value === ""
			? []
			: Array.isArray(value) ? value : String(value).split(",")
		).map(value => String(value).trim());
		Array.from(this.control.options).forEach(option => {
			option.selected = values.includes(option.value);
		});
		this.syncCheckboxes();
		return this;
	}
	enable() {
		super.enable();
		this.syncCheckboxes();
		return this;
	}
	disable() {
		super.disable();
		this.syncCheckboxes();
		return this;
	}
	clear() {
		return this.props.multiple ? this.value([]) : super.clear();
	}
	focus() {
		if (!this.checkboxList) return super.focus();
		this.checkboxList.querySelector("input:not(:disabled)")?.focus();
		return this;
	}
	applyAttributes() {
		this.setOptions(
			this.props.options ?? []
		);
		super.applyAttributes();
	}
	setOptions(options = []) {
		this.control.innerHTML = "";
		options.forEach(option => {
			const opt = document.createElement("option");
			opt.value = option.value;
			opt.textContent =
				option.label?.[this.locale]
				?? option.label
				?? option.value;
			if (option.selected)
				opt.defaultSelected = true;
			opt.disabled = !!option.disabled;
			if (option.dataset) {
				Object.entries(option.dataset)
					.forEach(([k, v]) => {
						opt.dataset[k] = v;
					});
			}
			this.control.appendChild(opt);
		});
		this.renderCheckboxes();
		return this;
	}
}
