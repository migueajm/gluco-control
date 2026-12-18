import Component from "../Core/Component.js";

export default class Icon extends Component {
	constructor(container, icon = "bi-info") {
		super(container, "i");
		this.addClass("bi", icon);
	}
}