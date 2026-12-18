import Router from "../Core/Routing/Router.js";

export default class Service {
	#_path;
	#path;
	#http;
	constructor(http, path){
		this.http = http;
		this._path = path;
	}

	setParams(params) {
		this.path = Router.setParams(this.#_path, params);
		return this;
	}
	get http() {
		 return this.#http;
	}
	set http(http) {
		this.#http = http;
	}
	get path() {
		 return this.#path;
	}
	set path(path) {
		this.#path = path;
	}
	set _path(path) {
		this.#_path = path;
	}
}