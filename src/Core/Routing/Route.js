export default class Route {
	constructor({
		definition,
		params = {},
		query = {},
		hash = "",
		fullPath = ""
	}) {
		this.definition = definition;
		this.params = params;
		this.query = query;
		this.hash = hash;
		this.fullPath = fullPath;
	}
	get path() {
		return this.definition.path;
	}
	get name() {
		return this.definition.name;
	}
	get component() {
		return this.definition.component;
	}
	get layout() {
		return this.definition.layout;
	}
	get title() {
		return this.definition.title;
	}
	get icon() {
		return this.definition.icon;
	}
	get auth() {
		return this.definition.auth;
	}
	get middleware() {
		return this.definition.middleware;
	}
	get roles() {
		return this.definition.roles;
	}
	get meta() {
		return this.definition.meta;
	}
	param(name) {
		return this.params[name] ?? null;
	}
	hasParam(name) {
		return name in this.params;
	}
	queryParam(name) {
		return this.query[name] ?? null;
	}
	hasQuery(name) {
		return name in this.query;
	}
}