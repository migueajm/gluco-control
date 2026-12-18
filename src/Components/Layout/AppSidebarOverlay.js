import Component from "../../Core/Component.js";

export default class AppSidebarOverlay extends Component {
	constructor(container){
		super(container,"div");
		this.addClass(
			"app-sidebar-overlay"
		);
		this.events.on(
			"sidebar.changed",
			open => {
				this.element.classList.toggle("show", open);
			}
		);
		this.on(
			"click",
			() => this.layout.closeSidebar()
		);
		this.element.classList.toggle('show', this.layout.isSidebarOpen());
		this.attr('aria-hidden', 'true');
	}
}
