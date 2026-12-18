export default class TranslatorService {
	constructor({
		storage,
		translations
	}) {
		this.storage = storage;
		this.translations = translations;
		this.key = "language";
		this.defaultLanguage = "en";
		this.supportedLanguages = ["en", "es"];
	}
	getLanguage() {
		const language = this.storage.get(
			this.key,
			this.defaultLanguage
		);
		return this.supportedLanguages.includes(language)
			? language
			: this.defaultLanguage;
	}
	setLanguage(language) {
		const selectedLanguage = this.supportedLanguages.includes(language)
			? language
			: this.defaultLanguage;
		this.storage.set(
			this.key,
			selectedLanguage
		);
		return selectedLanguage;
	}
	translate(key) {
		const language = this.getLanguage();
		return this.translations
			?.[language]
			?.[key]
			?? key;
	}
}
