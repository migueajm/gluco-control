import Container from "../../Container.js";
import NavbarBrand from "./NavbarBrand.js";
import NavbarHamburger from "./NavbarHamburger.js";
import NavbarBreadcrumb from "./NavbarBreadcrumb.js";
import NavbarActions from "./NavbarActions.js";
import Component from "../../../Core/Component.js";

export default class AppNavbar extends Component {
	constructor(container) {
		super(container, "nav");
		this.addClass("app-navbar")
			.append(
				new Container(container, true)
					.addClass("d-flex", "align-items-center", "justify-content-between", "h-100")
					.append(
						new Component(container, "div")
							.addClass('d-flex', 'align-items-center', 'gap-3')
							.append(
								new NavbarHamburger(container),
								new NavbarBrand(container)
							),
						new NavbarActions(container)
					)
			);
	}
}