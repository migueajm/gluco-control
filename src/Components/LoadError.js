import Empty from "./Empty.js";

export default class LoadError extends Empty {
	constructor(container) {
		super(container, "bi-cloud-slash", "infoLoadError", "infoLoadErrorHint");
	}
}