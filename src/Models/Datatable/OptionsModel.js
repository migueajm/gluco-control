export class OptionsModel {
	/**
	 * 
	 * @param {Object} [options]
	 * @param {any[]} [options.data]
	 * @param {Object[]} [options.columnDefs]
	 * @param {Object[]} [data.actions]
	 * @param {Objecj<{key: string}>} [data.checkboxes] {key: string}
	 */
	constructor(options = {}){
		this.data = options?.data ?? []
		this.columnDefs = options?.columnDefs ?? null,
		this.actions = options?.actions ?? null
		this.checkboxes = options?.checkboxes ?? null
	}
}