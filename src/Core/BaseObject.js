export default class BaseObject {
	constructor(container) {
		this.container = container;
	}
	get events() {
		return this.container.get("events");
	}
	get router() {
		return this.container.get("router");
	}
	get storage() {
		return this.container.get("store.localstorage");
	}
	get translator() {
		return this.container.get("controller.translator");
	}
	get theme() {
		return this.container.get("controller.theme");
	}
	get loader() {
		return this.container.get("loader");
	}
	get layout() {
		return this.container.get("controller.layout");
	}
}