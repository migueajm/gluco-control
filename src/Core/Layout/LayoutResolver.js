import LayoutRegistry from "./LayoutRegistry.js";


export default class LayoutResolver {
	constructor({
		defaultAuthLayout = "AuthLayout",
		defaultAppLayout = "AppLayout"
	} = {}) {
		this.defaultAuthLayout = defaultAuthLayout;
		this.defaultAppLayout = defaultAppLayout;
	}
	resolve(route, container, content, backButton = false) {
		const layoutName = route.layout ?? this.resolveDefault(route);
		const Layout = LayoutRegistry.get(
			layoutName
		);
		if (!Layout) {
			throw new Error(
				`Layout "${layoutName}" not registered`
			);
		}
		return new Layout(container, content, backButton);
	}
	resolveDefault(route) {
		if (route.auth) {
			return this.defaultAppLayout;
		}
		return this.defaultAuthLayout;
	}
}