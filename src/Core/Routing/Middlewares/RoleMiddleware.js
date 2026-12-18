import Config from "../../Config.js";
import RouteMiddleware from "./RouteMiddleware.js";


export default class RoleMiddleware extends RouteMiddleware {
	async handle(route, context) {
		const manager = context.resolve("manager.auth");
		const roles = route.roles ?? [];
		if (!manager.hasAnyRole(roles)) {
			return this.deny(Config.mainRoute);
		}
		return this.allow();
	}
}