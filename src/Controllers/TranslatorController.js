import Controller from "./Controller.js";

export default class TranslatorController extends Controller {
	get(key) {
		return this.service.translate(
			key
		);
	}
	setLanguage(language) {
		const selectedLanguage = this.service.setLanguage(
			language
		);
		document.documentElement.lang = selectedLanguage;
		this.events.emit(
			"language.changed",
			selectedLanguage
		);
		return selectedLanguage;
	}
	getCurrentLanguage() {
		return this.service.getLanguage();
	}
	initialize() {
		this.setLanguage(this.getCurrentLanguage());
	}

	toggle() {
		const currentLanguage = this.getCurrentLanguage();
		const newLanguage = currentLanguage === 'en' ? 'es' : 'en';
		this.setLanguage(newLanguage);
	}
}
