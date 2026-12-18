export default class EventDispatcher {
	constructor() {
		this.listeners = new Map();
	}
	on(event, callback) {
		if (!this.listeners.has(event)) {
			this.listeners.set(event, new Set());
		}
		this.listeners
			.get(event)
			.add(callback);
		return () => this.off(event, callback);
	}
	once(event, callback) {
		const wrapper = payload => {
			this.off(event, wrapper);
			callback(payload);
		};
		this.on(event, wrapper);
		return this;
	}
	off(event, callback) {
		const listeners = this.listeners.get(event);
		if (!listeners) {
			return this;
		}
		listeners.delete(callback);
		if (listeners.size === 0) {
			this.listeners.delete(event);
		}
		return this;
	}
	removeAll(event) {
		this.listeners.delete(event);
		return this;
	}
	clear() {
		this.listeners.clear();
		return this;
	}
	has(event) {
		return this.listeners.has(event);
	}
	emit(event, payload = null) {
		const listeners = this.listeners.get(event);
		if (!listeners) {
			return this;
		}
		for (const listener of listeners) {
			try {
				listener(payload);
			} catch (error) {
				console.error(
					`Error in event "${event}"`,
					error
				);
			}
		}
		return this;
	}
}