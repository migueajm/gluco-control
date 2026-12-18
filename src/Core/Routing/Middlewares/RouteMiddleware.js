import MiddlewareResult from "./MiddlewareResult.js";

export default class RouteMiddleware {
	/**
	 * @param {Route} route
	 * @param {RouteContext} context
	 * @returns {Promise<MiddlewareResult>}
	 */
	async handle(route, context) {
		return this.allow();
	}
	allow() {
		return MiddlewareResult.allow();
	}
	redirect(redirectTo, data = {}) {
		return MiddlewareResult.redirect(redirectTo, data);
	}
	deny(redirectTo = null, reason = null) {
		return MiddlewareResult.deny(
			redirectTo,
			reason
		);
	}
}