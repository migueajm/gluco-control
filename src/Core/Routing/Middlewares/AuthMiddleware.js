import RouteMiddleware from "./RouteMiddleware.js";

export default class AuthMiddleware extends RouteMiddleware {
	async handle(route, context) {
		const manager = context.resolve('manager.auth');
		if (manager.isAuthenticated()) {
			return this.allow();
		}
		return this.redirect("auth.signin", {reason:"AUTH_REQUIRED"});
	}
}