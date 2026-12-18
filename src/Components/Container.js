import Component from "../Core/Component.js";

export default class Container extends Component {
	constructor(container, fluid = false) {
		super(container, "div");
		this.addClass(
			fluid
				? "container-fluid"
				: "container"
		);
	}
}