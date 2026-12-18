import Empty from "./Empty.js";

export default class Unauthorized extends Empty {
	constructor(container) {
		super(container, "bi-hand-thumbs-down-fill", "unauthorized", "unauthorizedHint");
	}
}