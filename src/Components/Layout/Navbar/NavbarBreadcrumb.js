import Component from "../../../Core/Component.js";
import Icon from "../../Icon.js";

export default class NavbarBreadcrumb extends Component {
	constructor(container, backButton = false) {
		super(container, 'div');
		this.addClass("app-navbar-breadcrumb");
		this.events.on(
			"router.afterNavigate",
			route => {
				this.set(route.definition.breadcrumb, backButton);
			}
		);
	}

	set(items, back = false) {
		this.element.innerHTML = '';
		if(back){
			const i = new Icon(this.container, 'bi-chevron-left');
			i.addClass('back-button');
			i.on('click', () => this.router.back());
			this.append(i);
		}
		items.forEach((item, index) => {
			const breadcrumbItem = new Component(this.container, 'span');
			let text = item;
			let route = null;
			if(typeof item != 'string'){
				text = item.text
				route = item.route
			}
			breadcrumbItem.translate(text);
			if (index < items.length - 1) {
				breadcrumbItem.addClass('me-2', 'breadcrum-item');
			}
			const elements = [];
			if(index > 0) {
				elements.push((new Component(this.container, 'span'))
					.text('/'))
			}
			elements.push(breadcrumbItem);
			this.append(
				...elements
			);
			if(route){
				breadcrumbItem.on('click', () => this.router.navigate(item.route));
			}
		});
	}
}
