import { BadRequestError } from "../../Error/bad_request_error.js";
import { DEFAULT_ROUTE } from "../../Routes/AuthRoutes.js";
import RouteContext from "./RouteContext.js";

export default class Router {
	constructor({
		container,
		collection,
		matcher,
		guard,
		navigation,
		importManager,
		layoutResolver,
		appElement,
		defaultRoute = DEFAULT_ROUTE
	}) {
		this.container = container;
		this.collection = collection;
		this.matcher = matcher;
		this.guard = guard;
		this.navigation = navigation;
		this.importManager = importManager;
		this.layoutResolver = layoutResolver;
		this.context = new RouteContext({
			container: container,
			router: this
		});
		this.dispatcher = this.container.get('events');
		this.appElement = typeof appElement === "string"
			? document.querySelector(appElement)
			: appElement;
		this.currentPage = null;
		this.currentRoute = null;
		this.defaultRoute = defaultRoute;
	}
	start(notFoundPath = null) {
		window.addEventListener(
			"hashchange",
			() => this.resolve()
		);
		if (notFoundPath) {
			this.renderNotFound(notFoundPath);
			return;
		}
		this.resolve();
	}
	async navigate(name, params = {}, replace = false) {
		const route = this.collection.findByName(name);
		if (!route) {
			throw new Error(
				`Route "${name}" not found`
			);
		}
		let path = Router.setParams(
			route.path,
			params
		);
		if (replace) {
			this.navigation.replace(path);
			return;
		}
		this.navigation.navigate(
			path
		);
	}
	async back() {
		this.navigation.back();
	}
	async resolve() {
		let path = this.navigation.current();
		if (!path) {
			this.navigation.navigate(
				this.defaultRoute,
				{},
				true
			);
			return;
		}
		const route = this.matcher.match(path);
		if (!route) {
			await this.renderNotFound(path);
			return;
		}
		await this.dispatch(route);
	}
	async dispatch(route) {
		this.dispatcher.emit(
			"router.beforeNavigate",
			route
		);
		const authorization = await this.guard.authorize(
			route,
			this.context
		);
		if (!authorization.allowed) {
			this.dispatcher.emit(
				"router.navigationCancelled",
				{
					route,
					result: authorization
				}
			);
			if (
				authorization.redirectTo
			) {
				this.navigate(
					authorization.redirectTo
				);
			}
			return;
		}
		await this.render(route);
		this.dispatcher.emit(
			"router.afterNavigate",
			route
		);
	}
	async render(route) {
		await this.destroyCurrentPage();
		const Page = await this.loadPage(
			route.component
		);
		this.context.set(route);
		this.currentPage = new Page(this.context);
		const content = await this.currentPage.mount();
		const layout = this.layoutResolver
			.resolve(route, this.container, content, this.currentPage.backButton);
		const view = layout.mount();
		this.appElement.replaceChildren(view);
		this.currentRoute = route;
		this.context.set(
			route,
			this.currentPage,
			layout
		);
		this.dispatcher.emit(
			"router.pageLoaded",
			route
		);
	}
	async loadPage(component) {
		const module = await this.importManager.load(
			`./Pages/${component}.js`
		);
		return module.default;
	}
	async destroyCurrentPage() {
		if (
			!this.currentPage
		) {
			return;
		}
		if (
			typeof this.currentPage.destroy === "function"
		) {
			await this.currentPage.destroy();
			this.dispatcher.emit(
				"router.pageDestroyed",
				this.currentPage
			);
		}
		this.currentPage = null;
	}

	async renderNotFound(path) {
		await this.destroyCurrentPage();
		const Page = (await this.importManager.load(
			"./Pages/Error/NotFoundPage.js"
		)).default;
		this.currentPage = new Page(
			this.context
		);
		const content = await this.currentPage.mount();
		this.appElement.replaceChildren(content);
		this.context.set(
			null,
			this.currentPage,
			null
		);
		this.dispatcher.emit(
			"router.notFound",
			{
				path
			}
		);
	}

	static setParams(path, params)
	{
		if(path === undefined || !path) throw new BadRequestError('Router: path is required');
		Object.entries(params)
			.forEach(([key, value]) => {
				path = path.replace(
					`:${key}`,
					encodeURIComponent(value)
				);
			});
		return path;
	}
}
