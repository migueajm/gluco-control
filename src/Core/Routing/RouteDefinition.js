export default class RouteDefinition {
	constructor(path, options = {}) {
		this.path = RouteDefinition.normalize(path);
		this.name = options.name ?? this.path.replace(/\//g, ".");
		this.component = options.component ?? this.path;
		this.layout = options.layout ?? null;
		this.title = options.title ?? "";
		this.description = options.description ?? "";
		this.icon = options.icon ?? null;
		this.group = options.group ?? null;
		this.order = options.order ?? 0;
		this.hidden = options.hidden ?? false;
		this.auth = options.auth ?? false;
		this.breadcrumb = options.breadcrumb ?? [];
		this.roles = Object.freeze([
			...(options.roles ?? [])
		]);
		this.middleware = Object.freeze([
			...(options.middleware ?? [])
		]);
		this.meta = Object.freeze({
			...(options.meta ?? {})
		});
		Object.freeze(this);
	}
	copy(options = {}) {
		return new RouteDefinition(
			options.path ?? this.path,
			{
				name: options.name ?? this.name,
				component: options.component ?? this.component,
				layout: options.layout ?? this.layout,
				title: options.title ?? this.title,
				description: options.description ?? this.description,
				icon: options.icon ?? this.icon,
				group: options.group ?? this.group,
				order: options.order ?? this.order,
				hidden: options.hidden ?? this.hidden,
				breadcrumb: options.breadcrumb ?? this.breadcrumb,
				auth: options.auth ?? this.auth,
				roles: options.roles ?? this.roles,
				middleware: options.middleware ??
					this.middleware,
				meta: options.meta ??
					this.meta
			}
		);
	}
	static normalize(path) {
		return String(path)
			.replace(/^\/+/, "")
			.replace(/\/+$/, "");
	}
}