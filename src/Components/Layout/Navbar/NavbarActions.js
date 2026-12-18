import Component from "../../../Core/Component.js";
import Button from "../../Button.js";
import Icon from "../../Icon.js";

export default class NavbarActions extends Component {
	constructor(container) {
		super(container, "div");
		this.themeButton = new Button(
			container,
			"",
			"light"
		);
		this.languageButton = new Button(
			container,
			"",
			"light"
		);
		this.themeIcon = new Icon(
			container,
			"bi-moon-fill"
		);
		this.themeButton.append(this.themeIcon);
		this.spanLanguage = new Component(this.container, 'span');
		this.languageButton.append(
			new Icon(
				container,
				"bi-globe2"
			),
			this.spanLanguage.text(' ES')
		);
		this.addClass(
			"d-flex",
			"align-items-center",
			"gap-2"
		);
		this.append(
			this.languageButton,
			this.themeButton
		);
		this.bindEvents();
		this.updateThemeIcon(
			this.theme.getCurrentTheme()
		);
		this.updateLanguageButton(
			this.translator.getCurrentLanguage()
		);
	}
	bindEvents() {
		this.themeButton.on(
			"click",
			() => this.theme.toggle()
		);
		this.languageButton.on('click', () => this.translator.toggle());
		this.events.on(
			"theme.changed",
			theme => this.updateThemeIcon(theme)
		);
		this.events.on(
			"language.changed",
			language => this.updateLanguageButton(language)
		);
	}
	updateThemeIcon(theme) {
		this.themeIcon.setClass(
			theme === "dark"
				? "bi-sun-fill"
				: "bi-moon-fill"
		);
	}
	updateLanguageButton(currentLanguage) {
		this.spanLanguage.text(
			currentLanguage == "en"
				? " ES"
				: " EN"
		);
	}
}
