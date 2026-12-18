import Component from "../../Core/Component.js";

export default class Sidebar extends Component {
	constructor(container, options = {}) {
		super(container, "aside");
		const {
			className = "",
			width = ""
		} = options;
		this.addClass(
			"sidebar",
			className
		);
		if (width) {
			this.addClass(width);
		}
		this.containerElement = new Component(this.container,"div")
			.addClass(
				"sidebar-container",
				"d-flex",
				"flex-column"
			);
		this.menu = new Component(this.container,"ul")
			.addClass(
				"nav",
				"nav-pills",
				"flex-column"
			);
		this.containerElement.append(
			this.menu
		);
		this.append(
			this.containerElement
		);
	}
	addItem(item) {
		this.menu.append(item);
		return this;
	}
	addItems(items = []) {
		items.forEach(item => {
			this.addItem(item);
		});
		return this;
	}
}