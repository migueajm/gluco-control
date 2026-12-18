import Router from "./Routing/Router.js";

import RouteMatcher from "./Routing/RouteMatcher.js";
import RouteGuard from "./Routing/RouteGuard.js";
import Navigation from "./Routing/Navigation.js";
import RouteCollection from "./Routing/RouteCollection.js";
import ImportManager from "../ImportManager.js";
import LayoutResolver from "./Layout/LayoutResolver.js";
import LayoutRegistry from "./Layout/LayoutRegistry.js";
import AppLayout from "../Components/Layout/AppLayout.js";
import AuthLayout from "../Components/Layout/AuthLayout.js";
import PublicLayout from "../Components/Layout/PublicLayout.js";
import appRoutes from "../Routes/AppRoutes.js";
import FormRegistry from "../Builders/FormRegistry.js";
import CoreRegistry from "../Core/Dependencies.js";
import Container from "./Container.js";
import EventDispatcher from "./Routing/EventDispatcher.js";
import Routes from "../Routes/Routes.js";
import FormValidationManager from "../Managers/FormValidationManager.js";

export default class Application {
	constructor() {
		this.appElement = document.querySelector("#app-container");
		this.container = new Container();
		this.container.register('events', () => new EventDispatcher());
		this.navigation = new Navigation();
		this.routes = new RouteCollection();
		this.matcher = new RouteMatcher(this.routes);
		this.guard = new RouteGuard();
		this.layoutResolver = new LayoutResolver();
		this.coreRegistered = false;
		FormRegistry.register();
		this.registerLayouts();
		this.registerRoutes();
		this.router = new Router({
			container: this.container,
			matcher: this.matcher,
			guard: this.guard,
			navigation: this.navigation,
			importManager: ImportManager,
			layoutResolver: this.layoutResolver,
			appElement: this.appElement,
			collection: this.routes
		});
	}
	registerRoutes() {
		publicRoutes(this.routes);
		authRoutes(this.routes);
		appRoutes(this.routes);
	}
	registerLayouts() {
		LayoutRegistry.register(
			"AppLayout",
			AppLayout
		);
		LayoutRegistry.register(
			"AuthLayout",
			AuthLayout
		);
		LayoutRegistry.register(
			"PublicLayout",
			PublicLayout
		);
	}
	registerNavigationNotifications() {
		if (this.unsubscribeNavigationNotifications) return;
		this.unsubscribeNavigationNotifications = this.container.get("events").on(
			"router.navigationCancelled",
			({ result }) => {
				if(result.redirectTo == Routes.event) return;
				const reason = result.reason ?? result.data?.reason;
				const messages = {
					PERMISSION_REQUIRED: "navigationPermissionRequired",
					AUTH_REQUIRED: "navigationAuthRequired"
				};
				const key = messages[reason];
				if (!Object.hasOwn(messages, reason)) return;
				const translator = this.container.get("controller.translator");
				this.container.get("toast").warning(translator.get(key));
			}
		);
	}
	async registerCore() {
		await CoreRegistry(this.container, this.router, this.events);
		this.container.get('loader');
		this.container.get('controller.theme').initialize();
		this.container.get('controller.translator').initialize();
		this.formValidation = new FormValidationManager(
			this.container.get("controller.translator"),
			this.container.get("events")
		);
		this.container.get('controller.layout').initialize();
		this.registerNavigationNotifications();
		this.coreRegistered = true;
	}
	async start(notFoundPath = null) {
		if (!this.coreRegistered) {
			await this.registerCore();
		}
		const initialPath = String(window.APP_CONFIG?.initialSpaPath ?? "")
			.replace(/^#?\/?/, "")
			.replace(/\/+$/, "");
		const initialRoute = this.routes.find(initialPath);
		const isPublicRoute = initialRoute?.layout === "PublicLayout";

		if (!isPublicRoute) {
			await this.container.get("controller.auth").restoreSession();
		}

		this.router.start(notFoundPath);
	}
}
