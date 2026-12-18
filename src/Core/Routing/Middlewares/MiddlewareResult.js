export default class MiddlewareResult {
	constructor({
		allowed = true,
		redirectTo = null,
		reason = null,
		status = 200,
		data = {}
	} = {}) {
		this.allowed = allowed;
		this.redirectTo = redirectTo;
		this.reason = reason;
		this.status = status;
		this.data = data;
		Object.freeze(this);
	}
	static allow(data = {}) {
		return new MiddlewareResult({
			allowed: true,
			data
		});
	}
	static redirect(route, data = {}) {
		return new MiddlewareResult({
			allowed: false,
			redirectTo: route,
			status: 302,
			data
		});
	}
	static deny({
		redirectTo = null,
		reason = null,
		status = 403,
		data = {}
	} = {}) {
		return new MiddlewareResult({
			allowed: false,
			redirectTo,
			reason,
			status,
			data
		});
	}
}