import Form from "../Components/Form.js";

export default class FormBuilder {
	static registry = new Map();
	static register(type, component) {
		FormBuilder.registry.set(type, component);
	}
	constructor(container, {
		id = null,
		schema = {},
		className = "row",
		tag = "form"
	} = {}) {
		this.id = id;
		this.schema = schema;
		this.className = className;
		this.container = container;
		this.tag = tag;
	}
	mount() {
		const form = new Form(this.container, this.tag);
		if (this.id) {
			form.id(this.id);
		}
		form.addClass(...this.className.split(" "));
		Object.entries(this.schema).forEach(([name, props]) => {
			const control = this.createControl(
				name,
				props
			);
			if (control) {
				form.register(control);
				form.append(control);
			}
		});
		return form;
	}
	createControl(name, props) {
		const type = props.type ?? "text";
		const Control = FormBuilder.registry.get(type);
		if (!Control) {
			console.warn(
				`Control "${type}" no registrado.`
			);
			return null;
		}
		return new Control(
			this.container,
			name,
			props
		);
	}
}