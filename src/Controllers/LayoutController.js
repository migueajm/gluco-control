import Controller from "./Controller.js";

export default class LayoutController extends Controller {
	constructor(context) {
		super(context);
	}
	initialize() {
		this.service.initialize();
		this.events.emit(
			"sidebar.changed",
			this.service.isOpen()
		);
	}
	toggleSidebar() {
		this.events.emit(
			"sidebar.changed",
			this.service.toggle()
		);
	}
	openSidebar() {
		this.events.emit(
			"sidebar.changed",
			this.service.open()
		);
	}
	closeSidebar() {
		this.events.emit(
			"sidebar.changed",
			this.service.close()
		);
	}
	isSidebarOpen() {
		return this.service.isOpen();
	}
}
