export default class ThemeService {
	constructor(storage) {
		this.storage = storage;
		this.key = "theme";
		this.defaultTheme = "light";
	}
	get() {
		return this.storage.get(
			this.key,
			this.defaultTheme
		);
	}
	set(theme) {
		if (!["light", "dark"].includes(theme)) theme = this.defaultTheme;
		this.storage.set(
			this.key,
			theme
		);
		document.documentElement.dataset.theme = theme;
		document.documentElement.dataset.bsTheme = theme;
		document.documentElement.style.colorScheme = theme;
	}
	toggle() {
		const theme =
			this.get() === "dark"
				? "light"
				: "dark";
		this.set(theme);
		return theme;
	}
	init() {
		this.set(
			this.get()
		);
	}
}
