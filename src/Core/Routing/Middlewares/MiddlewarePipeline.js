import MiddlewareResult from "./MiddlewareResult.js";

export default class MiddlewarePipeline {
	constructor() {
		this.middlewares = [];
	}
	use(middleware) {
		this.middlewares.push(middleware);
		return this;
	}
	clear() {
		this.middlewares = [];
		return this;
	}
	async execute(route, context) {
		for (const middleware of this.middlewares) {
			const instance =
				middleware instanceof Function
					? new middleware()
					: middleware;
			const result =
				await instance.handle(
					route,
					context
				);
			if (
				!(result instanceof MiddlewareResult)
			) {
				throw new Error(
					"Middleware must return MiddlewareResult."
				);
			}
			if (!result.allowed) {
				return result;
			}
		}
		return MiddlewareResult.allow();
	}
}