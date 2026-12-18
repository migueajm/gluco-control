import { CustomError } from "./custom_error.js";

export class BadRequestError extends CustomError {
	/**
	 * @param {string} message
	 */
	constructor(message) {
		super('BadRequestError', message, 400)
		this.statusText = 'Bad request.';
	}
}