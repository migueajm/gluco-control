import FormBuilder from "../../../Builders/FormBuilder.js";
import Card from "../../../Components/Card.js";
import Loading from "../../../Components/Loading.js";
import Table from "../../../Components/Table.js";
import Component from "../../../Core/Component.js";
import Icons from "../../../Core/Icons.js";
import { BadRequestError } from "../../../Error/bad_request_error.js";
import FormManager from "../../../Managers/FormManager.js";
import { ActionModel } from "../../../Models/Datatable/ActionModel.js";
import { OptionsModel } from "../../../Models/Datatable/OptionsModel.js";
import { RenderModel } from "../../../Models/Datatable/RenderModel.js";

export default class Request extends Component {
	constructor(container, controller) {
		super(container, 'div', 'tab-panel-container');
		this.controller = controller.controllers('exhibitor.request');
		this.controller.page = this;
		this.content();
	}

	content() {
		try {
			this.buildTable();
			this.controller.setCurrent();
		} catch (error) {
			console.error(error, 'Request.content');
			throw error;
		}
	}

	async buildTable() {
		const loading = new Loading(this.container);
		this.append(loading);
		await this.controller.forms();
		const { data, columnDefs } = await this.controller.execute(() => this.controller.all())
		const table = new Table(
			this.container,
			this.controller.constructor.TABLE_ID
		);
		loading.remove();
		this.append(table);
		this.init(table, data, columnDefs);
		this.table = table;
		this.tableActive = true;
		await this.buildForm();
	}

	async buildForm() {
		const [
			detailForm,
			totalForm,
			productDetailForm
		] = await this.forms();
		await this.buildProductTable();
		this.formContainer = new Component(
			this.container, 'div',
			'request-forms-exhibitor-container'
		).attr('hidden', true)
			.append([
				new Card(this.container, true)
					.title(
						'recordDetail',
						true,
						(this.controller
							.t('buyId') + ': ' + (this.controller
								.current() || '')
								.trim()
						)
					)
					.content([
						detailForm
							.addClass('col-sm-12 col-md-8'),
						new Component(this.container, 'div', 'col-sm-12 col-md-4')
							.append(this.productTable),
						productDetailForm
							.addClass('col-sm-12 col-md-4')
							.attr('hidden', true),
						totalForm
							.addClass('col-sm-12'),
					], 'row'),
			]);
		this.controller.formManagers = {
			detail: new FormManager(detailForm.element),
			total: new FormManager(totalForm.element),
			productDetail: new FormManager(productDetailForm.element)
		}
		this.append(this.formContainer);
	}

	toggle() {
		if(!this?.table || !this?.formContainer) {
			throw new BadRequestError('Request: table or formContainer undefined')
		}
		const tContainer = this.table.dataTableInstance.table().container();
		const fContainer = this.formContainer.element;
		const toggleBtn = document
			.getElementById(this.controller.constructor.TOGGLE_ID);
		const icon = '<i class="bi %"></i>'
		if(this.tableActive){
			tContainer.hidden = true;
			fContainer.hidden = false;
			this.tableActive = false;
			toggleBtn.innerHTML = icon.replace('%', Icons.back) + this.controller.t('requests')
			return;
		}
		tContainer.hidden = false;
		fContainer.hidden = true;
		toggleBtn.innerHTML = icon.replace('%', Icons.cardList) + this.controller.t('create')
		this.tableActive = true;
	}

	init(table, data, columnDefs) {
		table.initDataTable(
			new OptionsModel({
				data,
				columnDefs,
				actions: this.actions
			})
		);
	}

	async forms() {
		const {
			detail,
			total,
			productDetail
		} = await this.controller.forms();
		this.formsInstances = [
			new FormBuilder(
				this.container,
				{
					id: this.controller.constructor.FORMS_ID.detail,
					schema: detail
				}
			).mount(),
			new FormBuilder(
				this.container,
				{
					id: this.controller.constructor.FORMS_ID.total,
					schema: total
				}
			).mount(),
			new FormBuilder(
				this.container,
				{
					id: this.controller.constructor.FORMS_ID.productDetail,
					schema: productDetail
				}
			).mount()
		];
		return this.formsInstances;
	}

	async buildProductTable() {
		const {data, columnDefs} = await this.controller.products();
		this.productTable = new Table(
			this.container,
			this.controller.constructor.PRODUCT_TABLE_ID
		).initDataTable(new OptionsModel({
			data,
			columnDefs,
			actions: this.actions,
			checkboxes: {key: 'id'}
		}));
	}

	get actions() {
		return [
			new ActionModel({
				data: 'buyId',
				render: id => Table
					.actionsDataTable(this.container, [
					new RenderModel({
						onclick: '_showProductRequest',
						value: id
					})
				])
			})
		];
	}
}