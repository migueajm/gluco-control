import Component from "../Core/Component.js";
import Icon from "./Icon.js";

export default class Empty extends Component {
	constructor(container, icon = 'bi-search', titleKey = 'empty', hintKey = 'emptyHint') {
		super(container, "div", 'empty');
		this.append(
			new Icon(this.container, icon),
			new Component(this.container, "h2").translate(titleKey),
			new Component(this.container, "p").translate(hintKey)
		)
	}
}