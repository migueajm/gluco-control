import Component from "../Core/Component.js";

export default class Modal extends Component {
	static registry = new Map();
	static SIZE_SMALL = "sm";
	static SIZE_LARGE = "lg";
	static MEDIUM_LARGE = "md";
	static FULL_SCREEN = "fullscreen";
	constructor(container, {
		id,
		title = "",
		subtitle = "",
		titleKey = null,
		subtitleKey = null,
		body = "",
		closeText = null,
		closeTextKey = null,
		actionText = null,
		actionTextKey = null,
		hiddenAction = false,
		className = "",
		size = "",
		onConfirm = null,
		closeUponConfirmation = true
	}) {
		super(container, "div");
		this.id = id;
		this.titleValue = title;
		this.titleKey = titleKey;
		this.bodyValue = body;
		this.closeText = closeText;
		this.actionText = actionText;
		this.closeTextKey = closeTextKey ?? (closeText === null ? "close" : null);
		this.actionTextKey = actionTextKey ?? (actionText === null ? "accept" : null);
		this.hiddenAction = hiddenAction;
		this.className = className;
		this.size = size;
		this.onConfirm = onConfirm;
		this.bsModal = null;
		this.resolvePromise = null;
		this.closeUponConfirmation = closeUponConfirmation;
		this.build();
		this.refreshTranslations();
		this.unsubscribeLanguage = this.events.on(
			"language.changed",
			() => this.refreshTranslations()
		);
	}
	refreshTranslations() {
		if (this.titleKey) this.titleElement.textContent = this.t(this.titleKey);
		if (this.closeTextKey) this.cancelButton.textContent = this.t(this.closeTextKey);
		if (this.actionTextKey) this.confirmButton.textContent = this.t(this.actionTextKey);
	}
	build() {
		if (this.element.dataset.initialized)
			return this.element;
		this.element.id = this.id;
		this.element.tabIndex = -1;
		this.element.className = `modal fade ${this.className}`;
		const dialog = document.createElement("div");
		dialog.className = `modal-dialog ${this.size ? `modal-${this.size}` : ""}`;
		const content = document.createElement("div");
		content.className = "modal-content";
		dialog.appendChild(content);
		this.element.appendChild(dialog);
		this.header = document.createElement("div");
		this.header.className = "modal-header";
		this.titleElement = document.createElement("div");
		this.title(this.titleValue, this.titleKey, this.subtitle, this.subtitleKey);
		const close = document.createElement("button");
		close.type = "button";
		close.className = "btn-close";
		close.dataset.bsDismiss = "modal";
		this.header.append(
			this.titleElement,
			close
		);
		this.bodyElement = document.createElement("div");
		this.bodyElement.className = "modal-body";
		this.body(this.bodyValue);
		this.footer = document.createElement("div");
		this.footer.className = "modal-footer";
		this.cancelButton = document.createElement("button");
		this.cancelButton.className = "btn btn-secondary";
		this.cancelButton.dataset.bsDismiss = "modal";
		this.cancelButton.textContent = this.closeText;
		this.confirmButton = document.createElement("button");
		this.confirmButton.className = `btn btn-primary ${this.hiddenAction ? "d-none" : ""}`;
		this.confirmButton.textContent = this.actionText;
		this.footer.append(
			this.cancelButton,
			this.confirmButton
		);
		content.append(
			this.header,
			this.bodyElement,
			this.footer
		);
		this.element.dataset.initialized = true;
		return this.element;
	}

	mount() {
		if (!this.element.parentNode) {
			document.body.appendChild(this.element);
		}
		if (!this.bsModal) {
			this.initialize();
		}
		return this;
	}

	initialize() {
		this.bsModal = new bootstrap.Modal(this.element, {
			backdrop: "static",
			keyboard: false
		});
		this.element.addEventListener("show.bs.modal", () => {
			const activeElement = document.activeElement;
			this.returnFocusElement = this.element.contains(activeElement) ? null : activeElement;
		});
		this.element.addEventListener("hide.bs.modal", () => {
			// Release focus before Bootstrap applies aria-hidden to the modal.
			const activeElement = document.activeElement;
			if (this.element.contains(activeElement)) {
				activeElement.blur();
			}
		});
		this.confirmButton.addEventListener("click", () => {
			this.onConfirm?.();
			this.resolvePromise?.(true);
			if (this.closeUponConfirmation) {
				this.bsModal.hide();
			}
		});
		this.element.addEventListener("hidden.bs.modal", () => {
			if (this.returnFocusElement?.isConnected) {
				this.returnFocusElement.focus({ preventScroll: true });
			}
			this.returnFocusElement = null;
			this.resolvePromise?.(false);
		});
		Modal.registry.set(this.id, this);
	}
	show() {
		this.mount();
		this.bsModal.show();
		return new Promise(resolve => {
			this.resolvePromise = resolve;
		});
	}
	hide() {
		this.bsModal.hide();
		return this;
	}
	destroy() {
		this.unsubscribeLanguage?.();
		this.bsModal?.dispose();
		this.element.remove();
		Modal.registry.delete(this.id);
	}
	title(title, titleKey = null, subtitle = null, subtitleKey = null) {
		this.titleValue = title;
		this.titleKey = titleKey;
		this.titleElement.innerHTML = "";
		const titleElement = document.createElement('h5');
		titleElement.className = 'modal-title';
		if (title instanceof Node)
			titleElement.appendChild(title);
		else if (typeof title?.mount === "function")
			titleElement.appendChild(title.mount());
		else
			titleElement.innerHTML = title;
		if (this.titleKey) titleElement.textContent = this.t(this.titleKey);
		const subtitleElement = document.createElement('p');
		subtitleElement.className = 'modal-subtitle';
		if (subtitle instanceof Node)
			subtitleElement.appendChild(subtitle);
		else if (typeof subtitle?.mount === "function")
			subtitleElement.appendChild(subtitle.mount());
		else
			subtitleElement.innerHTML = subtitle;
		if (subtitleKey) subtitleElement.textContent = this.t(subtitleKey);
		this.titleElement.append(titleElement, subtitleElement)
		return this;
	}
	body(body) {
		this.bodyValue = body;
		this.bodyElement.innerHTML = "";
		if (body instanceof Node)
			this.bodyElement.appendChild(body);
		else if (typeof body?.mount === "function")
			this.bodyElement.appendChild(body.mount());
		else
			this.bodyElement.innerHTML = body;
		return this;
	}
	action(text, actionTextKey = null) {
		this.actionText = text;
		this.actionTextKey = actionTextKey;
		this.confirmButton.textContent = actionTextKey ? this.t(actionTextKey) : text;
		return this;
	}
	close(text, closeTextKey = null) {
		this.closeText = text;
		this.closeTextKey = closeTextKey;
		this.cancelButton.textContent = closeTextKey ? this.t(closeTextKey) : text;
		return this;
	}
	hideAction(value = true) {
		this.hiddenAction = value;
		this.confirmButton.classList.toggle(
			"d-none",
			value
		);
		return this;
	}

	static async confirm(container, {
		title = "Confirm action",
		message = "",
		onConfirm = null,
		actionTextKey = 'confirm',
		icon = null
	} = {}) {
		const modal = new Modal(container, {
			id: 'confirm-modal-' + (new Date).getTime(),
			title: icon ? `<i class="${icon}"></i> ${title}` : title,
			onConfirm,
			body: message,
			closeTextKey: 'cancel',
			actionTextKey: actionTextKey,
			size: 'md'
		})
		try {
			return await modal.show();
		} finally {
			modal.destroy();
		}
	}
}
