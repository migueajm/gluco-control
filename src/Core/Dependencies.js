export default async function (container, router) {
	const { default: ImportManager } = await import("../ImportManager.js");

	const modulePaths = {
		// Core & Config
		Config: "./Core/Config.js",
		HttpClient: "./Core/Http/HttpClient.js",
		LocalStorageDriver: "./Core/Store/Drivers/LocalStorageDriver.js",
		SessionStorageDriver: "./Core/Store/Drivers/SessionStorageDriver.js",
		Base64Encoder: "./Core/Store/Encoders/Base64Encoder.js",
		StorageManager: "./Core/Store/StorageManager.js",
		translations: "./i18n/i18n.js",
		// UI Components
		Loader: "./Components/Loader.js",
		Toast: "./Components/Toast.js",
		// Managers
		Manager: "./Managers/Manager.js",
		// Services
		ThemeService: "./Services/ThemeService.js",
		TranslatorService: "./Services/TranslatorService.js",
		SidebarService: "./Services/SidebarService.js",
		// Controllers
		ThemeController: "./Controllers/ThemeController.js",
		TranslatorController: "./Controllers/TranslatorController.js",
		LayoutController: "./Controllers/LayoutController.js",
	};

	const entries = await Promise.all(
		Object.entries(modulePaths).map(async ([key, path]) => {
			const mod = await ImportManager.load(path);
			return [key, mod.default ?? mod[key]];
		})
	);
	const m = Object.fromEntries(entries);
	const createStorage = Driver => new m.StorageManager({
		namespace: window.APP_CONFIG.secureStorage,
		driver: new Driver(),
		encoder: new m.Base64Encoder(),
	});
	const registerController = (name, Controller, serviceKey, managerKey = null) => {
		container.register(name, c => new Controller({
			container: c,
			service: c.get(serviceKey),
			router: c.get("router"),
			manager: managerKey ? c.get(managerKey) : null
		}));
	};
	const registerManager = (name, Manager) => {
		container.register(name, c => new Manager(c.get('store.cache')));
	};
	const registerHttpService = (name, Service, withTranslator = true) => {
		container.register(name, c =>
			withTranslator
				? new Service(c.get("http"), c.get("controller.translator"))
				: new Service(c.get("http"))
		);
	};
	container.register("router", () => router);
	container.register("importManager", () => ImportManager);
	container.register("loader", c => new m.Loader(c));
	container.register("toast", c => new m.Toast(c), { singleton: true });
	container.register("store.localstorage", () => createStorage(m.LocalStorageDriver));
	container.register("store.cache", () => createStorage(m.SessionStorageDriver));
	container.register("manager.default", c => new m.Manager(c.get('store.cache')));
	container.register("service.theme", c => new m.ThemeService(c.get("store.localstorage")));
	registerController("controller.theme", m.ThemeController, "service.theme");
	container.register("service.translator", c => new m.TranslatorService({
		storage: c.get("store.localstorage"),
		translations: m.translations,
	}));
	registerController("controller.translator", m.TranslatorController, "service.translator");
	container.register("http", c => {
		const storage = c.get("store.localstorage");
		const client = new m.HttpClient({
			baseURL: m.Config.baseUrl,
			dispatcher: c.get("events"),
			config: {},
			storage,
			onUnauthorized: () => {
				c.get("manager.auth").logout();
				const appRouter = c.get("router");
				if (appRouter.currentRoute?.name !== "auth.signin") {
					appRouter.navigate("auth.signin", {}, true);
				}
			},
			toast: c.get("toast"),
			translator: c.get("controller.translator"),
		});

		const token = storage.get("token");
		if (typeof token === "string" && token) {
			client.setAuthToken(token);
		}
		return client;
	});

	container.register("manager.auth", c => new m.AuthManager(c.get("store.localstorage"), c.get('store.cache')));
	container.register("service.sidebar", c => new m.SidebarService(
		c.get("store.localstorage"),
		c.get("http"),
		c.get("controller.translator")
	));
	registerController("controller.layout", m.LayoutController, "service.sidebar");
	const modules = [
	];

	for (const [key, service, controller, needsTranslator, manager] of modules) {
		registerHttpService(`service.${key}`, service, needsTranslator);
		if (controller) {
			if(manager) {
				registerManager(`manager.${key}`, manager);
			}
			registerController(
				`controller.${key}`,
				controller,
				`service.${key}`,
				manager ? `manager.${key}` : 'manager.default'
			);
		}
	}
}
