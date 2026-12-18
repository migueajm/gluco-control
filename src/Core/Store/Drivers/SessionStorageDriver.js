import StorageDriver from "../StorageDriver.js"

export default class SessionStorageDriver extends StorageDriver {
	get(key) {
		return sessionStorage.getItem(key);
	}
	set(key, value) {
		sessionStorage.setItem(key, value);
	}
	has(key) {
		return sessionStorage.hasOwnProperty(key);
	}
	remove(key) {
		sessionStorage.removeItem(key);
	}
	clear() {
		sessionStorage.clear();
	}
	keys() {
		return Object.keys(sessionStorage);
	}
}