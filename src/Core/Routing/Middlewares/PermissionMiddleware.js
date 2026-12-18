import RouteMiddleware from "./RouteMiddleware.js";
import MiddlewareResult from "./MiddlewareResult.js";
import Config from "../../Config.js";

export default class PermissionMiddleware extends RouteMiddleware {
	async handle(route, context) {
		const module = route.meta.module;
		const permission = route.meta.permission ?? "VIEW";
		if (!module) {
			return MiddlewareResult.allow();
		}
		const allowed = context.resolve("manager.auth").hasPermission(module, permission);
		if (allowed) {
			return MiddlewareResult.allow();
		}
		return MiddlewareResult.deny({
			status: 403,
			reason: "PERMISSION_REQUIRED",
			redirectTo: Config.mainRoute
		});
	}
}
