import Modal from "../../Components/Modal.js";
import AppPage from "../../Core/AppPage.js";
import Component from "../../Core/Component.js";
import LoadError from "../../Components/LoadError.js";
let Header, Tabs;
export default class ExhibitorDetailPage extends AppPage {
	constructor(context) {
		super(context, true);
		this.container = context.container;
		this.controller = context.resolve("controller.exhibitor.detail");
	}

	async mount() {
		this.controller.page = this;
		const root = new Component(this.container, "div", "page");
		this.element = root.mount();
		try {
			const [header, tabs] = await this._build()
			root.append(header, tabs);
		} catch (error) {
			console.error("Exhibitor detail render failed", error);
			root.append(new LoadError(this.container));
		}
		return this.element;
	}

	showED(url, companyName) {
		const id = this.controller.constructor.FORM_KEY + '-view-modal'
		let modal = Modal.registry.has(id) ? Modal.registry.get(id) : null;
		if (!modal) {
			modal = new Modal(this.container, {
				id: id,
				body: '',
				size: Modal.FULL_SCREEN,
				hiddenAction: true,
				closeUponConfirmation: false,
			});
		}
		const iframe = new Component(this.container, 'iframe');
		iframe.attr('src', url);
		iframe.attr('width', '100%');
		iframe.attr('height', '100%');
		modal.body(iframe);
		modal.title(companyName);
		modal.show();
	}

	async destroy() {
		this.formModal?.destroy();
		this.formModal = null;
		if (this.controller.page === this) this.controller.page = null;
		await super.destroy();
	}

	async _build() {
		const path =  this.controller.constructor.COMPONENT_PATH;
		({Header, Tabs} = await this.loadComponents({
			Header: path + "Header.js",
			Tabs: path + "Tabs.js"
		}));
		const current = this.controller
			.manager.current();
		let title = current?.companyName ?? this.controller.t('newRecord');
		this.headerPage = this.register(new Header(
			this.container,{
				title,
				descriptionKey : current?.companyName
					? 'updateExhibitor'
					: "newExhibitor",
				eyebrow: (this.controller.t('booth') + ': ' +(current?.standList ?? '')).trim()
			}
		));
		this.tabs = this.register(
			new Tabs(
				this.container,
				this.controller,
				this.headerPage
			)
		);
		return [this.headerPage, this.tabs]
	}
}
