import Config from "../Core/Config.js";
import FormErrorManager from "../Managers/FormErrorManager.js";

export default class Controller {
	constructor(context = {}) {
		this.context = context;
		this.container = context.container ?? null;
		this.service = context.service ?? null;
		this.router = context.router ?? null;
		this.manager = context?.manager ?? null;
	}
	async execute(callback) {
		try {
			this.loading(true);
			const result =
				await callback();
			return result;
		}
		catch (error) {
			this.handleError(
				error
			);
			throw error;
		}
		finally {
			this.loading(false);
		}
	}
	loading(status) {
		if (
			this.loader
		) {
			status
				? this.loader.show()
				: this.loader.hide();
		}
	}
	handleError(error) {
		if (
			this.errorHandler
		) {
			this.errorHandler.handle(
				error
			);
			return;
		}
		console.error(error);
		this.toast.warning(error.message, 10000);
	}
	navigate(route, params = {}) {
		if (!this.router) {
			throw new Error(
				"Router not available in controller"
			);
		}
		return this.router.navigate(
			route,
			params
		);
	}
	resolve(name) {
		if (!this.container) {
			throw new Error(
				"Dependency container not available"
			);
		}
		return this.container.get(
			name
		);
	}
	controllers(name) {
		return this.resolve(`controller.${name}`);
	}
	services(name) {
		return this.resolve(`service.${name}`);
	}
	managers(name) {
		return this.resolve(`manager.${name}`);
	}
	stores(name) {
		return this.resolve(`store.${name}`);
	}
	t(key) {
		return this.container
			.get("controller.translator")
			.get(key);
	}
	account() {
		const storage = this.stores("localstorage");
		return storage.get(Config.keys.account);
	}
	setError(form, errors) {
		const errorManager = new FormErrorManager(form);
		errorManager.setErrors(errors);
	}

	get loader() {return this.resolve('loader')}

	get toast() {return this.resolve('toast')}

	get events() {return this.resolve('events')}
}