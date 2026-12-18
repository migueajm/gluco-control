import StorageDriver from "../StorageDriver.js"

export default class LocalStorageDriver extends StorageDriver {
	get(key) {
		return localStorage.getItem(key);
	}
	set(key, value) {
		localStorage.setItem(key, value);
	}
	has(key) {
		return localStorage.hasOwnProperty(key);
	}
	remove(key) {
		localStorage.removeItem(key);
	}
	clear() {
		localStorage.clear();
	}
	keys() {
		return Object.keys(localStorage);
	}
}