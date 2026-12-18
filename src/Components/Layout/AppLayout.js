import AppNavbar from "./Navbar/AppNavbar.js";
import AppSidebar from "./AppSidebar.js";
import Component from "../../Core/Component.js";
import NavbarBreadcrumb from "./Navbar/NavbarBreadcrumb.js";
import AppSidebarOverlay from "./AppSidebarOverlay.js";
export default class AppLayout extends Component {
	constructor(container, content, backButton = false) {
		super(container, 'div');
		this.addClass('app-layout')
			.append(
				new AppNavbar(container),
				new AppSidebar(container),
				new AppSidebarOverlay(container),
				new Component(container, 'main')
					.addClass('app-main')
					.append(
						new NavbarBreadcrumb(container, backButton),
						content
					)
			)
	}
}