import FormBuilder from "../../../Builders/FormBuilder.js";
import Card from "../../../Components/Card.js";
import Component from "../../../Core/Component.js";
import FormManager from "../../../Managers/FormManager.js";

export default class Data extends Component {
	static SCHEMAS_KEY = 'exhibitor-schemas';
	static FORMS_ID = {
		tax: 'tax-exhibitor-form',
		commercial: 'commercial-exhibitor-form'
	};
	constructor(container, controller, service) {
		super(container, 'div', 'tab-panel-container', 'flex');
		this.controller = controller;
		this.manager = controller.manager;
		this.service = service;
		this.content()
			.then(res => this.append(...res));
	}
	content() {
		try {
			return this.controller.execute(async () => {
				const {tax, commercial} = await this.findSchemas();
				const taxForm = (new FormBuilder(
					this.container,
					{
						id: this.constructor.FORMS_ID.tax,
						schema: tax
					}
				)).mount();
				const commercialForm = (new FormBuilder(
					this.container,
					{
						id: this.constructor.FORMS_ID.commercial,
						schema: commercial
					}
				)).mount();
				this.formManagers = {
					tax: new FormManager(taxForm.element),
					commercial: new FormManager(commercialForm.element)
				};
				const current = this.manager.current();
				this.controller.formManagers = this.formManagers;
				if(current){
					this.formManagers
						.commercial
						.setData(current)
					this.formManagers
						.tax
						.setData(current)
				}
				return [
					this.card(commercialForm.element, 'commercialData', ('ID: #' + (current?.exhibitorId ?? ''))),
					this.card(taxForm.element, 'taxData', ('ID: #' + (current?.taxId ?? '')))
				];
			})
		} catch (error) {
			console.error('Data.content: ', error);
			throw error;
		}
	}

	card(form, titleKey, spanText = null) {
		return (new Card(
			this.container,
			true
		))
			.title(titleKey, true, spanText)
			.content(form);
	}

	async findSchemas() {
		let schemas = this.manager
			.get(this.constructor.SCHEMAS_KEY);
		if(schemas) return schemas;
		schemas = await this.service.form();
		this.manager.set(
			this.constructor.SCHEMAS_KEY, schemas
		);
		return schemas;
	}
}