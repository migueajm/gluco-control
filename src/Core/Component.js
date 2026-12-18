import BaseObject from "./BaseObject.js";

export default class Component extends BaseObject {
	constructor(container, tag = "div", ...classes) {
		if (!container) {
			throw new Error("Component constructor must be called with a container");
		}
		super(container);
		this.element = (tag && typeof tag.mount === "function")
			? tag.mount()
			: document.createElement(tag);
		this.addClass(...classes);
	}
	addClass(...classes) {
		const validClasses = classes
			.filter(
				className => typeof className === "string" && className.trim() !== ""
			)
			.flatMap(item => item.trim().split(/\s+/))
			.filter(Boolean);
		if (validClasses.length) {
			this.element.classList.add(...validClasses);
		}
		return this;
	}
	removeClass(...classes) {
		this.element.classList.remove(...classes);
		return this;
	}
	setClass(classes) {
		this.element.className = classes;
		return this;
	}
	attr(name, value) {
		this.element.setAttribute(name, value);
		return this;
	}
	id(id) {
		this.element.id = id;
		return this;
	}
	html(html) {
		this.element.innerHTML = html;
		return this;
	}
	text(text) {
		this.element.textContent = text;
		return this;
	}
	translate(key) {
		this.translationKey = key;
		this.refreshTranslation();
		this.events.on(
			"language.changed",
			() => this.refreshTranslation()
		);
		return this;
	}
	refreshTranslation() {
		if (!this.translationKey) {
			return;
		}
		this.text(
			this.t(
				this.translationKey
			)
		);
	}
	t(key) {
		return this.translator.get(key);
	}
	append(...children) {
		children.flat().forEach(child => {
			this.appendChild(child);
		});
		return this;
	}
	prepend(...children) {
		children.flat().forEach(child => {
			this.appendChild(child, true);
		});
		return this;
	}

	appendChild(child, prepend = false) {
		const method = prepend ? 'prepend' : 'appendChild';
		if (child == null) {
			return;
		}
		if (child instanceof Node) {
			this.element[method](child);
			return;
		}
		// Components loaded with ImportManager may have a different module
		// identity than components imported statically (because of ?v=...).
		// Use the component contract instead of instanceof Component.
		if (typeof child.mount === "function") {
			const mounted = child.mount();
			const element = mounted instanceof Node
				? mounted
				: mounted?.element;
			if (element instanceof Node) {
				this.element[method](element);
				return;
			}
		}
		this.element[method](
			document.createTextNode(String(child))
		);
	}
	on(event, callback) {
		this.element.addEventListener(event, callback);
		return this;
	}
	qs(selector) {
		return this.element.querySelector(selector);
	}
	mount() {
		return this.element;
	}
	remove() {
		this.element.remove();
		return this;
	}
}
