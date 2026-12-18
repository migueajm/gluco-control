import Component from "../Core/Component.js";

export default class Row extends Component {
	constructor(container) {
		super(container, "div");
		this.addClass("row");
	}
}