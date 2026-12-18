import Empty from "./Empty.js";

export default class Loading extends Empty {
	constructor(container) {
		super(container, "bi-hourglass-split", "infoLoad", "infoLoadHint");
	}
}