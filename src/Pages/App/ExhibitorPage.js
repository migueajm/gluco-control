import Modal from "../../Components/Modal.js";
import AppPage from "../../Core/AppPage.js";
import Component from "../../Core/Component.js";
import Table from "../../Components/Table.js";
import LoadError from "../../Components/LoadError.js";
import PageHeader from "../../Components/PageHeader.js";

export default class ExhibitorPage extends AppPage {
	constructor(context) {
		super(context);
		this.container = context.container;
		this.controller = context.resolve("controller.exhibitor");
	}

	mount() {
		this.controller.page = this;
		const root = new Component(this.container, "div", "page");
		this.element = root.mount();
		root.append(
			this.register(new PageHeader(this.container, {
				id: "exhibitor-header",
				titleKey: "exhibitorTitle",
				descriptionKey: "exhibitorSubtitle",
				actions: [{
					labelKey: "exhibitorAdd",
					icon: "bi-plus-circle",
					onClick: event => this.controller.show(event)
				}]
			}))
		);
		try {
			const table = new Table(this.container, this.controller.constructor.tableId);
			root.append(table);
			this.initDataTable();
		} catch (error) {
			console.error("Exhibitors render failed", error);
			root.append(new LoadError(this.container));
		}
		return this.element;
	}

	showED(url, companyName) {
		const id = this.controller.constructor.FORM_KEY + '-view-modal'
		let modal = Modal.registry.has(id) ? Modal.registry.get(id) : null;
		if(!modal) {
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

	async initDataTable() {
		try {
			const { data } = await this.controller.findAll(
				this.controller.manager.has(this.constructor.CACHE_KEY)
			);
			const table = Table.find(this.controller.constructor.tableId);
			table.initDataTable({
				data, checkboxes: { key: 'exhibitorId' }, actions: [
					{
						titleKey: "actions",
						data: {},
						render: data => {
							return `
              <div class="table-actions">
                <a class="btn btn-outline-primary" onclick="_showExhibitorDetail(event, ${data.exhibitorId})"
									data-bs-toggle="tooltip"
									data-bs-placement="top"
									data-bs-title="${this.controller.t('recordDetail')}"
								>
                  <i class="bi bi-pencil-square"></i>
                </a>
                <a class="btn btn-outline-primary" onclick="_showED(event, ${data.exhibitorId}, '${data.companyName}')"
									data-bs-toggle="tooltip"
									data-bs-placement="top"
									data-bs-title="${this.controller.t('goToEd')}"
								>
                  <i class="bi bi-ui-checks"></i>
                </a>
              </div>
            `
						}
					}
				]
			})
		} catch (error) {
			console.error("Failed to load events", error);
		}
	}

	async reload() {
		const { data } = await this.controller.findAll(true);
		const table = Table.find(this.controller.constructor.tableId);
		table.setData(data);
	}

	async destroy() {
		this.formModal?.destroy();
		this.formModal = null;
		if (this.controller.page === this) this.controller.page = null;
		await super.destroy();
	}
}
