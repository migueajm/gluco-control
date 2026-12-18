import Controller from "./Controller.js";

export default class ThemeController extends Controller {
	constructor(context) {
		super(context);
	}
	initialize() {
		this.service.init();
	}
	toggle() {
		const theme = this.service.toggle();
		this.events.emit(
			"theme.changed",
			theme
		);
	}
	getCurrentTheme() {
		return this.service.get();
	}
}