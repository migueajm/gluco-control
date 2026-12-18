import Component from "../Core/Component.js";

export default class Col extends Component {
	constructor(container) {
		super(container, "div");
		this.addClass("col");
	}
	xs(size) {
		this._replaceBreakpoint("", size);
		return this;
	}
	sm(size) {
		this._replaceBreakpoint("sm", size);
		return this;
	}
	md(size) {
		this._replaceBreakpoint("md", size);
		return this;
	}
	lg(size) {
		this._replaceBreakpoint("lg", size);
		return this;
	}
	xl(size) {
		this._replaceBreakpoint("xl", size);
		return this;
	}
	xxl(size) {
		this._replaceBreakpoint("xxl", size);
		return this;
	}
	_replaceBreakpoint(bp, size) {
		[...this.element.classList]
			.filter(c => bp
				? c.startsWith(`col-${bp}-`)
				: /^col-\d+$/.test(c))
			.forEach(c => this.element.classList.remove(c));
		this.addClass(
			bp
				? `col-${bp}-${size}`
				: `col-${size}`
		);
	}
}