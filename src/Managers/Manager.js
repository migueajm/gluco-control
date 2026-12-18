
export default class Manager{
	constructor(storage){
		this.storage = storage;
	}
	has(key) {
		return this.storage.has(key);
	}
	get(key, defaultValue = null) {
		return this.storage.get(key, defaultValue);
	}
	set(key, value) {
		this.storage.set(key, value);
	}
	remove(key) {
		this.storage.remove(key);
	}
	clear() {
		this.storage.clear();
	}
}