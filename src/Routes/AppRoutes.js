import AuthMiddleware from "../Core/Routing/Middlewares/AuthMiddleware.js";
import RouteDefinition from "../Core/Routing/RouteDefinition.js";
import PermissionMiddleware from "../Core/Routing/Middlewares/PermissionMiddleware.js";
import Routes from "./Routes.js";

/**
 * 
 * @param {RouteCollection} routes 
 */
export default function (routes) {
	routes.group({
		prefix: "app",
		namespace: "App",
		layout: "AppLayout"
	}, app => {
		app.add(new RouteDefinition(
			"/exhibitors",
			{
				name: Routes.exhibitors,
				component: "ExhibitorPage",
				breadcrumb: ["exhibitors"],
				roles: ["ROLE_USER"],
				meta: {module: "Exhibitor", permission: "VIEW"},
				middleware: [AuthMiddleware, PermissionMiddleware]
			}
		));
		app.add(new RouteDefinition(
			"/exhibitors/:id",
			{
				name: Routes.exhibitorDetail,
				component: "ExhibitorDetailPage",
				breadcrumb: [{text: "exhibitors", route: Routes.exhibitors}, "recordDetail"],
				roles: ["ROLE_USER"],
				meta: {module: "ExhibitorDetail", permission: "VIEW"},
				middleware: [AuthMiddleware, PermissionMiddleware]
			}
		));
	});
}
