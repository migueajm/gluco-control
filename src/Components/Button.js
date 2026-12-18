import Component from "../Core/Component.js";

export default class Button extends Component {
	constructor(container, keyTranslation = "", color = "primary") {
		super(container, "button");
		this.addClass("btn", `btn-${color}`)
			.translate(keyTranslation);
	}
}