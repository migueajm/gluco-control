export class TabItemModel {
	/**
	 * @param {Object} [data]
	 * @param {string} [data.id]
	 * @param {string} [data.labelKey]
	 * @param {import('../Core/Component.js').Component} [data.content]
	 * @param {import('./TabItemActionModel.js').TabItemAction[]} [data.actions]
	 */
	constructor(data = {}) {
		/** @type {string | undefined} */
		this.id = data.id,
		/** @type {string | undefined} */
		this.labelKey = data.labelKey,
		/** @type {import('../Core/Component.js').Component | null} */
		this.content = data?.content ?? null,
		/** @type {import('./TabItemAction.js').TabItemAction[]} */
		this.actions = data.actions ?? []
	}
}