// react state
export default class AuthStore {
	constructor() {
		this.state = {
			user: null
		};
		this.listeners = [];
	}
	setUser(user) {
		this.state.user = user;
		this.notify();
	}
	subscribe(callback) {
		this.listeners.push(callback);
	}
	notify() {
		this.listeners.forEach(
			cb => cb(this.state)
		);
	}
}