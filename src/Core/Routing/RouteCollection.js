import RouteGroup from "./RouteGroup.js";

export default class RouteCollection {
	constructor() {
		this.byPath = new Map();
		this.byName = new Map();
	}
	add(route) {
		if (this.byPath.has(route.path)) {
			throw new Error(
				`Route "${route.path}" already exists.`
			);
		}
		if (
			route.name &&
			this.byName.has(route.name)
		) {
			throw new Error(
				`Route "${route.name}" already exists.`
			);
		}
		this.byPath.set(
			route.path,
			route
		);
		if (route.name) {
			this.byName.set(
				route.name,
				route
			);
		}
		return this;
	}
	group(options, callback) {
		callback(
			new RouteGroup(
				this,
				options
			)
		);
		return this;
	}
	find(path) {
		return this.byPath.get(path) ?? null;
	}
	findByName(name) {
		return this.byName.get(name) ?? null;
	}
	all() {
		return [
			...this.byPath.values()
		];
	}
}