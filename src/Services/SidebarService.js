export default class SidebarService {
	static STORAGE_KEY = "sidebar";
	static STORAGE_MENU_KEY = "menu";
	static STORAGE_MODULES_KEY = "modules";
	constructor(storage, http, translator) {
		this.storage = storage;
		this.http = http;
		this.translator = translator;
		this.opened = false;
	}
	initialize() {
		this.opened = this.storage.get(
			SidebarService.STORAGE_KEY,
			false
		);
	}
	isOpen() {
		return this.opened;
	}
	open() {
		this.opened = true;
		this.persist();
		return this.opened;
	}
	close() {
		this.opened = false;
		this.persist();
		return this.opened;
	}
	toggle() {
		this.opened = !this.opened;
		this.persist();
		return this.opened;
	}
	persist() {
		this.storage.set(
			SidebarService.STORAGE_KEY,
			this.opened
		);
	}
	async menu() {
		let data = this.storage.get(SidebarService.STORAGE_MENU_KEY);
		if (data) {
			return data;
		}
		data = this.http.get(
			"/sidebar/menu",
			{
				locale: this.translator.getCurrentLanguage()
			}
		);
		await this._persist(data);
		return data;
	}
	async _persist(data) {
		data = await data;
		this.storage.set(
			SidebarService.STORAGE_MENU_KEY,
			data
		);
		let modules = [];
		data.data.groups.forEach(group => {
			modules.push(...group.items);
		});
		this.storage.set(
			SidebarService.STORAGE_MODULES_KEY,
			modules
		);
	}
}
