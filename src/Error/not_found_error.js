import { CustomError } from "./custom_error.js";

export class NotFoundError extends CustomError {
	/**
	 * @param {string} message
	 */
	constructor(message) {
		super('NotFoundError', message, 404)
		this.statusText = 'Not found.';
	}
}