import Route from "./Route.js";

export default class RouteMatcher {
	constructor(collection) {
		this.collection = collection;
		this.cache = new Map();
	}
	match(url = window.location.href) {
		const current = this.parse(url);
		const routes = this.sortRoutes(
			this.collection.all()
		);
		for (const definition of routes) {
			const result = this.matchDefinition(
				definition,
				current.path
			);
			if (!result) {
				continue;
			}
			return new Route({
				definition,
				params: result,
				query: current.query,
				hash: current.hash,
				fullPath: current.fullPath
			});
		}
		return null;
	}
	parse(url) {
		// Hash Router
		if (url.includes("#")) {
			const hash = url.split("#")[1] ?? "";
			const [path, query] = hash.replace(/^\/?/, "").split("?");
			return {
				path,
				hash,
				query: Object.fromEntries(
					new URLSearchParams(query ?? "")
				),
				fullPath: url
			};
		}
		// History Router
		const parser =
			new URL(
				url,
				window.location.origin
			);
		return {
			path: parser.pathname
				.replace(/^\/+/, "")
				.replace(/\/+$/, ""),
			hash: parser.hash,
			query: Object.fromEntries(
				parser.searchParams.entries()
			),
			fullPath: parser.href
		};
	}
	matchDefinition(definition, current) {
		const compiled = this.compile(definition.path);
		const matches = current.match(
			compiled.regex
		);
		if (!matches) {
			return null;
		}
		const params = {};
		compiled.keys.forEach(
			(key, index) => {
				params[key] = decodeURIComponent(
					matches[index + 1]
				);
			}
		);
		return params;
	}
	compile(path) {
		if (this.cache.has(path)) {
			return this.cache.get(path);
		}
		const keys = [];
		let regex = "^";
		path
			.split("/")
			.forEach(segment => {
				if (segment === "*") {
					regex += "/?(.*)";
					keys.push("*");
					return;
				}
				if (segment.startsWith(":")) {
					keys.push(
						segment.substring(1)
					);
					regex += "/([^/]+)";
					return;
				}
				regex += "/" +
					segment.replace(
						/[.*+?^${}()|[\]\\]/g,
						"\\$&"
					);
			});
		regex += "/?$";
		const compiled = {
			regex: new RegExp(
				regex.replace("^/", "^")
			),
			keys
		};
		this.cache.set(
			path,
			compiled
		);
		return compiled;
	}
	sortRoutes(routes) {
		return [...routes]
			.sort((a, b) => {
				return this.weight(b.path)
					-
					this.weight(a.path);
			});
	}
	weight(path) {
		return path
			.split("/")
			.reduce((weight, segment) => {
				if (segment === "*") {
					return weight;
				}
				if (
					segment.startsWith(":")
				) {
					return weight + 1;
				}
				return weight + 10;
			}, 0);
	}
}