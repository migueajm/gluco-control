import AppPage from "../../Core/AppPage.js";
let Button, Container, Component;

export default class NotFoundPage extends AppPage {
	constructor(context) {
		super(context);
		this.container = context.container;
	}
	async mount() {
		({ Button, Container, Component } = await this.loadComponents({
			Button: "./Components/Button.js",
			Container: "./Components/Container.js",
			Component: "./Core/Component.js",
		}));
		const container = new Component(this.container, "div")
			.addClass("page-not-found");
		const notFoundContainer = new Container(this.container)
			.addClass('not-found-container')
		container.append(notFoundContainer);
		const title = new Component(this.container, 'div')
			.addClass('not-found-code')
			.text('404')
		const error = new Component(this.container, 'h1')
			.translate('notFoundTitle')
		const p = new Component(this.container, 'p')
			.translate('notFoundDescription');
		const button = new Button(this.container, 'notFoundBack')
			.addClass('btn-back')
			.on('click', () => {
				if (window.history.length > 1) {
					window.history.back();
					return;
				}
				this.context.navigate('auth.signin');
			});
		notFoundContainer.append(title, error, p, button);
		return this.render(container);
	}
}
