import Component from "../Core/Component.js";

export default class Toast extends Component {

	static containerId = "toast-container";
	static delay = 5000;
	static types = {
		success: "bi bi-check-circle-fill text-success",
		warning: "bi bi-exclamation-triangle-fill text-warning",
		error: "bi bi-x-circle-fill text-danger",
		info: "bi bi-info-circle-fill text-info"
	}
	constructor(container) {
		super(container, "div");
		this.element.id = Toast.containerId;
		this.element.className = "app-toast-container";
	}
	mount() {
		const existing = document.getElementById(Toast.containerId);
		if (existing) {
			this.element = existing;
		} else {
			document.body.appendChild(this.element);
		}
		return this;
	}
	createToast(message, type, delay) {
		const toast = document.createElement("div");
		toast.className = `app-toast app-toast-${type}`;
		const header = document.createElement("div");
		header.className = "app-toast-header";
		const left = document.createElement("div");
		left.className = "d-flex align-items-center";
		left.style = "gap: 1rem;";
		const icon = document.createElement("i");
		icon.classList = Toast.types[type];
		const title = document.createElement("span");
		title.textContent = '  ' + this.t(type);
		left.append(
			icon,
			title
		);
		const close = document.createElement("button");
		close.type = "button";
		close.className = "app-close-btn";
		close.innerHTML = "&times;";
		close.onclick = () => toast.remove();
		const body = document.createElement("div");
		body.className = "app-toast-body";
		if (message instanceof HTMLElement) {
			body.append(message);
		} else {
			body.textContent = message;
		}
		header.append(
			left,
			close
		);
		toast.append(
			header,
			body
		);
		this.element.append(
			toast
		);
		if (delay > 0) {
			setTimeout(
				() => toast.remove(),
				delay
			);
		}
		return toast;
	}
	show(
		message,
		type = "success",
		delay = Toast.delay
	) {
		this.mount();
		return this.createToast(
			message,
			type,
			delay
		);
	}
	success(message, delay) {
		return this.show(
			message,
			"success",
			delay
		);
	}
	warning(message, delay = (Toast.delay * 3)) {
		return this.show(
			message,
			"warning",
			delay
		);
	}
	error(message, delay = (Toast.delay * 3)) {
		return this.show(
			message,
			"error",
			delay
		);
	}
	info(message, delay = (Toast.delay * 2)) {
		return this.show(
			message,
			"info",
			delay
		);
	}
	clear() {
		this.element.replaceChildren();
	}
	capitalize(text) {
		return text.charAt(0).toUpperCase()
			+ text.slice(1);
	}
}
