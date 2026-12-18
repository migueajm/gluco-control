
export default class AppPage {
	constructor(context = {}, backButton = false) {
		this.context = context;
		this.element = null;
		this.components = [];
		this.destroyed = false;
		this.loading = false;
		this.backButton = backButton
	}
	async loadComponents(definitions) {
		const importManager = this.context.resolve("importManager");
		const entries = await Promise.all(
			Object.entries(definitions).map(async ([name, path]) => {
				const module = await importManager.load(path);
				const component = module?.default ?? module?.[name];
				if (component == null) {
					throw new Error(`The module "${path}" does not export "default"`);
				}
				return [name, component];
			})
		);
		return Object.fromEntries(entries);
	}
	async loadComponent(path, name = "default") {
		const components = await this.loadComponents({ [name]: path });
		return components[name];
	}
	async mount() {
		throw new Error(
			"mount() must be implemented"
		);
	}
	async init() {
		return true;
	}
	register(component) {
		this.components.push(
			component
		);
		return component;
	}
	render(component) {
		this.element = component.mount
				? component.mount()
				: component;
		return this.element;
	}
	showLoading() {
		this.loading = true;
		this.context.loader?.show();
	}
	hideLoading() {
		this.loading = false;
		this.context.loader?.hide();
	}
	handleError(error) {
		this.context.errorHandler?.handle(
			error
		);
	}
	async activate() {
	}
	async deactivate() {
	}
	async destroy() {
		if(this.destroyed){
			return;
		}
		await this.deactivate();
		this.components.forEach(
			component => {
				if(
					typeof component.destroy === "function"
				){
					component.destroy();
				}
			}
		);
		this.components = [];
		if(this.element){
			this.element.remove();
		}
		this.element = null;
		this.destroyed = true;
	}
}
