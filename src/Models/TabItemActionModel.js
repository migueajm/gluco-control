export class TabItemActionModel {
	/**
	 * 
	 * @param {Object} [data]
	 * @param {string} [data.id]
	 * @param {string} [data.labelKey]
	 * @param {string} [data.icon]
	 * @param {(event) => void} [data.onClick]
	 */
	constructor(data = {}) {
		/** @type {string | undefined} */
		this.id = data.id,
		/** @type {string | undefined} */
		this.labelKey = data.labelKey,
		/** @type {string | undefined} */
		this.icon = data.icon,
		/** @type {(e) => void} */
		this.onClick = data.onClick
	}
}