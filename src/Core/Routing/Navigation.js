import { DEFAULT_ROUTE } from "../../Routes/AuthRoutes.js";
export default class Navigation {
	constructor(defaultRoute = DEFAULT_ROUTE) {
		this.defaultRoute = defaultRoute;
	}
	current() {
		return window.location.hash
		.replace(/^#\/?/, "");
	}
	navigate(path) {
		window.location.hash = "/" + path;
	}
	replace(path) {
		history.replaceState(
			{},
			"",
			"#/" + path
		);
		window.dispatchEvent(
			new HashChangeEvent("hashchange")
		);
	}
	back() {
		history.back();
	}
	forward() {
		history.forward();
	}
	reload() {
		location.reload();
	}
}