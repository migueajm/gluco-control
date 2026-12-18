import Component from "../Core/Component.js";

export default class Loader extends Component {
	static loaderId = "app-loader-backdrop";
	constructor(container) {
		super(container, "div");
		this.pending = 0;
		this.element.id = Loader.loaderId;
		this.element.className = "app-loader-backdrop";
		this.element.style.display = "none";
		const loader = document.createElement("div");
		loader.className = "app-loader";
		this.spinner = document.createElement("div");
		this.spinner.className = "app-loader-spinner";
		this.message = document.createElement("div");
		this.message.className = "app-loader-message";
		loader.append(
			this.spinner,
			this.message
		);
		this.element.append(loader);
		this.registerEvents();
	}
	registerEvents() {
		this.events.on(
			"http.request.started",
			payload => {
				this.start(
					payload?.message
				);
			}
		);
		this.events.on(
			"http.request.finished",
			() => this.stop()
		);
	}
	mount() {
		if (!this.element.parentNode) {
			document.body.appendChild(
				this.element
			);
		}
		return this;
	}
	start(message = null) {
		this.pending++;
		message ??= this.t("processing");
		this.show(message);
	}
	stop() {
		this.pending = Math.max(
			0,
			this.pending - 1
		);
		if (!this.pending) {
			this.hide();
		}
	}
	show(message = "...") {
		this.mount();
		document.body.style.pointerEvents = "none";
		this.message.textContent =
			message;
		this.element.style.display =
			"flex";
	}
	hide() {
		document.body.style.pointerEvents =
			"auto";
		this.element.style.display =
			"none";
	}
	isLoading() {
		return this.pending > 0;
	}
}