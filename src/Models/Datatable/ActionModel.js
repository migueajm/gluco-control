export class ActionModel {
	/**
	 * 
	 * @param {Object} [options]
	 * @param {string|null} [options.titleKey]
	 * @param {string|object} [options.data]
	 * @param {(event) => void} [data.onClick]
	 */
	constructor(options = {}){
		this.titleKey = options?.titleKey ?? 'actions'
		this.data = options?.data || {},
		this.render = options.render
	}
}