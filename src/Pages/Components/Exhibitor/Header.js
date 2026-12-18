import PageHeader from "../../../Components/PageHeader.js";

export default class Header extends PageHeader {
	constructor(container, {title, descriptionKey, eyebrow}) {
		super(container,{
			id: "exhibitor-header",
			title,
			eyebrow,
			descriptionKey,
			actions: []
		});
	}
}