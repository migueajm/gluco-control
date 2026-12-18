import Forbidden from "../../../Components/Forbidden.js";
import LoadError from "../../../Components/LoadError.js";
import Loading from "../../../Components/Loading.js";
import Tab from "../../../Components/Tab.js";
import { TabItemActionModel } from "../../../Models/TabItemActionModel.js";
import { TabItemModel } from "../../../Models/TabItemModel.js";
import { TabModel } from "../../../Models/TabModel.js";
let Component;
export default class Tabs extends Tab {
	constructor(container, controller, header) {
		super(container, new TabModel({
			id: 'exhibitor-detail',
			pageHeader: header,
			activeTab: controller.currentTab(),
			tabs: Tabs.tabs(Tabs.tabsActions(controller)),
			onChange: async ({ id, panel, content, actions }) => {
				const [x, i] = id.split('-');
				const tabData = Tabs.tabsActions(controller)[i];
				controller.setCurrentTab(id);
				header.setDescription('', tabData.descriptionKey);
				this.setContent(id, new Loading(container));
				controller.execute(async () => {
					if(i != 'data' && !controller.current()) {
						this.setContent(id, new Forbidden(container));
						return;
					}
					const content = await this.buildContent({
						container,
						controller,
						service: controller.service,
						page: controller.page,
						...tabData});
					this.setContent(id, content);
				});
			}
		}));
		this.navigation.addClass('tab-exhibitor-detail-sticky');
		this.controller = controller;
	}

	async buildContent({container, controller, service, page, componentPath}) {
		try {
			({Component} = await page.loadComponents({
				Component: componentPath
			}));
			return new Component(container, controller, service, page);
		} catch (error) {
			console.error(error,'Tabs.buildContent');
			return new LoadError(container);
		}
	}

	static tabs(tabs) {
		return Object.values(tabs).map(tab => new TabItemModel({
			id: tab.id,
			labelKey: tab.key,
			actions: tab.actions
		}));
	}

	static tabsActions(controller) {
		const path = controller.constructor.COMPONENT_PATH;
		const reqController = controller.controllers('exhibitor.request');
		const current = controller.current();
		return {
			data: {
				id: "exhibitor-data",
				key: 'profile',
				descriptionKey: "updateExhibitor",
				componentPath: path + 'Data.js',
				actions: [
					new TabItemActionModel({
						labelKey: current ? 'save' : 'create',
						icon: current ? 'bi-disc-fill' : 'bi-person-plus-fill',
						onClick: () => controller.submit()
					})
				]
			},
			request: {
				id: "exhibitor-request",
				key: 'request',
				descriptionKey: "requestDescription",
				componentPath: path + 'Request.js',
				actions: current
					? [
							new TabItemActionModel({
								id: reqController.constructor.TOGGLE_ID,
								labelKey: reqController.current() ? 'save' : 'create',
								icon: reqController.current() ? 'bi-disc-fill' : 'bi-card-list',
								onClick: () => reqController.toggle()
							})
						]
					: []
			},
			telemarketing: {
				id: "exhibitor-telemarketing",
				key: 'telemarketing',
				descriptionKey: "telemarketingDescription"
			},
			license: {
				id: "exhibitor-license",
				key: 'licenses',
				descriptionKey: "licenseDescription"
			},
			equipmentCustodyForm: {
				id: "exhibitor-equipmentCustodyForm",
				key: "equipmentCustodyForm",
				descriptionKey: "equipmentCustodyFormDescription"
			},
			survey: {
				id: "exhibitor-survey",
				key: "surveys",
				descriptionKey: "surveyDescription"
			}
		};
	}
}