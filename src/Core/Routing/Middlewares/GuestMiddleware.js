import Config from "../../Config.js";
import RouteMiddleware from "./RouteMiddleware.js";

export default class GuestMiddleware extends RouteMiddleware {
	async handle(route, context) {
		const manager = context.resolve('manager.auth');
		if (manager.isAuthenticated()) {
			return this.redirect(Config.mainRoute);
		}
		return this.allow();
	}
}
