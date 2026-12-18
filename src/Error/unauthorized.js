import { CustomError } from "./custom_error.js";

export class UnauthorizedError extends CustomError {
	
	constructor(message = 'Unauthorized') {
			super('UnauthorizedError', message, 401);
			super(message);
	}
}
