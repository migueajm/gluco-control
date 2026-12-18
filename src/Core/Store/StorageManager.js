export default class StorageManager {
	constructor({
		namespace,
		driver,
		encoder
	}) {
		this.namespace = namespace;
		this.driver = driver;
		this.encoder = encoder;
	}

	set(key, value) {
		this.driver.set(
			this.key(key),
			this.encoder.encode(value)
		);
	}

	get(key, defaultValue = null) {
		const value = this.driver.get(
			this.key(key)
		);
		if (value === null) {
			return defaultValue;
		}
		return this.encoder.decode(value);
	}

	has(key) {
		return this.driver.has(this.key(key));
	}

	remove(key) {
		this.driver.remove(this.key(key));
	}

	key(key) {
		return `${this.namespace}:${key}`;
	}

	clear() {
		this.driver.clear();
	}
}
