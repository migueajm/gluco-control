import StorageDriver from "../StorageDriver.js";

export default class MemoryStorageDriver extends StorageDriver {
	constructor() { super(); this.values = new Map(); }
	get(key) { return this.values.get(key) ?? null; }
	set(key, value) { this.values.set(key, value); }
	has(key) { return this.values.has(key); }
	remove(key) { this.values.delete(key); }
	clear() { this.values.clear(); }
	keys() { return [...this.values.keys()]; }
}
