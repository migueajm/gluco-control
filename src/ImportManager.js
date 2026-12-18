import Config from "./Core/Config.js";
import { BadRequestError } from "./Error/bad_request_error.js";

export default class ImportManager {
	static async load(path) {
		if(typeof path != 'string') throw new BadRequestError(
			`ImportManager: path is not allowed(${typeof path} : ${path}`
		);
		const separator = path.includes("?") ? "&" : "?";
		return await import(
			`${path}${separator}v=${Config.version}`
		);
	}
}