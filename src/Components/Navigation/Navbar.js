import Component from "../../Core/Component.js";

export default class Navbar extends Component {
	constructor(container, options = {}) {
		super(container, "nav");
		const {
			expand = "lg",
			className = "bg-body-tertiary"
		} = options;
		this.addClass(
			"navbar",
			`navbar-expand-${expand}`,
			...className.split(' ')
		);
		this.container = new Component(container, "div")
			.addClass("container-fluid");
		this.append(
			this.container
		);
	}
	addContent(component) {
		this.container.append(
			component
		);
		return this;
	}
	brand(title, href = "#") {
		this.container.append(
			new Component(this.container, "a")
				.addClass("navbar-brand")
				.attr("href", href)
				.text(title)
		);
		return this;
	}
}