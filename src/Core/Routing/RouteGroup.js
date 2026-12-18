import RouteDefinition from "./RouteDefinition.js";

export default class RouteGroup {

	constructor(collection, options = {}) {

		this.collection =
			collection;

		this.options = {

			prefix:
				options.prefix ?? "",

			namespace:
				options.namespace ?? "",

			layout:
				options.layout ?? null,

			auth:
				options.auth ?? false,

			roles:
				options.roles ?? [],

			middleware:
				options.middleware ?? [],

			meta:
				options.meta ?? {},

			icon:
				options.icon ?? null

		};

	}

	add(definition) {

		if (!(definition instanceof RouteDefinition)) {

			throw new Error(
				"RouteDefinition expected."
			);

		}

		const path =
			this.join(
				this.options.prefix,
				definition.path
			);

		const component =
			this.join(
				this.options.namespace,
				definition.component
			);

		this.collection.add(

			definition.copy({

				path,

				component,

				layout:
					definition.layout ??
					this.options.layout,

				auth:
					definition.auth ??
					this.options.auth,

				icon:
					definition.icon ??
					this.options.icon,

				roles: [

					...this.options.roles,

					...definition.roles

				],

				middleware: [

					...this.options.middleware,

					...definition.middleware

				],

				meta: {

					...this.options.meta,

					...definition.meta

				}

			})

		);

		return this;

	}

	group(options, callback) {

		const child =
			new RouteGroup(

				this.collection,

				{

					prefix:
						this.join(
							this.options.prefix,
							options.prefix
						),

					namespace:
						this.join(
							this.options.namespace,
							options.namespace
						),

					layout:
						options.layout ??
						this.options.layout,

					auth:
						options.auth ??
						this.options.auth,

					roles: [

						...this.options.roles,

						...(options.roles ?? [])

					],

					middleware: [

						...this.options.middleware,

						...(options.middleware ?? [])

					],

					meta: {

						...this.options.meta,

						...(options.meta ?? {})

					},

					icon:
						options.icon ??
						this.options.icon

				}

			);

		callback(child);

		return this;

	}

	join(...parts) {

		return parts

			.filter(Boolean)

			.join("/")

			.replace(/\/+/g, "/");

	}

}