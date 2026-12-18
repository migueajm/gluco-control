export class RenderModel {
	/**
	 * 
	 * @param {Object} [options]
	 * @param {string|null} [options.onclick]
	 * @param {any} [options.value]
	 * @param {string} [options.className]
	 * @param {Object} [data.dataset]
	 * @param {string} [data.icon]
	 */
	constructor(options = {}){
		this.onclick = options?.onclick ?? null
		this.value = options.value,
		this.className = options?.className ?? 'btn btn-outline-prymary',
		this.dataset = options?.dataset ?? {},
		this.icon = options?.icon ?? 'bi-pencil-square'
	}
}