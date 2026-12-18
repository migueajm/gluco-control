export default class Container {
	constructor() {
		this.bindings = new Map();
		this.instances = new Map();
	}
	register(
		name,
		factory,
		{
			singleton = true
		} = {}
	) {
		this.bindings.set(
			name,
			{
				factory,
				singleton
			}
		);
		return this;
	}
	get(name) {
		if (
			this.instances.has(name)
		) {
			return this.instances.get(name);
		}
		const binding = this.bindings.get(name);
		if (!binding) {
			throw new Error(
				`Dependency "${name}" not registered`
			);
		}
		const instance = binding.factory(
			this
		);
		if (binding.singleton) {
			this.instances.set(
				name,
				instance
			);
		}
		return instance;
	}
	has(name) {
		return this.bindings.has(name);
	}
	clear() {
		this.instances.clear();
	}
	remove(name) {
		this.bindings.delete(name);
		this.instances.delete(name);
	}
}