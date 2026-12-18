export class TabModel {
	/**
	 * @param {Object} [data]
	 * @param {string} [data.id]
	 * @param {import('../Components/PageHeader.js').PageHeader | null} [data.pageHeader]
	 * @param {string} [data.activeTab]
	 * @param {import('./TabItemModel.js').TabItemModel[]} [data.tabs]
	 * @param {(({id: string, panel: HTMLElement, content: import('../Core/Component.js').Component, actions: import('./TabItemActionModel.js').TabItemActionModel[]}) => void) | undefined} [data.onChange]
	 */
	constructor(data = {}) {
		/** @type {string | undefined} */
		this.id = data.id;
		/** @type {import('../Components/PageHeader.js').PageHeader | null} */
		this.pageHeader = data.pageHeader ?? null;
		/** @type {string | undefined} */
		this.activeTab = data.activeTab;
		/** @type {import('./TabItemModel.js').TabItemModel[]} */
		this.tabs = data.tabs ?? [];
		/** @type {(({id: string, panel: HTMLElement, content: import('../Core/Component.js').Component, actions: import('./TabItemActionModel.js').TabItemActionModel[]}) => void) | undefined} */
		this.onChange = data.onChange;
	}
}
