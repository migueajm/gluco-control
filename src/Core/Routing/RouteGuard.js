import MiddlewarePipeline from "./Middlewares/MiddlewarePipeline.js";

export default class RouteGuard {
	constructor() {
		this.pipeline = new MiddlewarePipeline();
	}
	async authorize(route, context) {
		this.pipeline.clear();
		route.middleware.forEach(
			middleware => this.pipeline.use(middleware)
		);
		return await this.pipeline.execute(
			route,
			context
		);
	}
}