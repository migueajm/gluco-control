import Empty from "./Empty.js";

export default class Forbidden extends Empty {
	constructor(container) {
		super(container, "bi-band", "forbidden", "forbiddenHint");
	}
}