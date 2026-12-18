export default class RouteContext {
    constructor({
        container = null,
        router = null
    } = {}) {
        this.container = container;
        this.router = router;
        this.route = null;
        this.page = null;
        this.layout = null;
        this.previousRoute = null;
    }
    set(route, page = null, layout = null) {
        this.previousRoute = this.route;
        this.route = route;
        this.page = page;
        this.layout = layout;
        return this;
    }
    get params() {
        return this.route?.params ?? {};
    }
    get query() {
        return this.route?.query ?? {};
    }
    resolve(id) {
        return this.container.get(id);
    }
    navigate(route) {
        return this.router.navigate(route);
    }
}