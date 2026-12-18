import Component from "../../../Core/Component.js";
import Config from "../../../Core/Config.js";

export default class NavbarBrand extends Component{
		constructor(container) {
				super(container, 'a');
				this.auth = container.get('manager.auth');
				this.logo = new Component(container, 'img')
					.addClass('app-navbar-logo')
					.attr('alt', 'AMIC Dental')
					.attr('onerror', 'this.style.display = "none"');
				this.updateLogo(this.theme.getCurrentTheme());
				this.addClass("app-navbar-brand")
					.append(
						this.logo,
						new Component(container, 'span')
							.translate('appName'),
						new Component(container, 'span', 'app-navbar-connection')
					);
				this.connection = this.element.lastElementChild;
				this.updateConnectionLabel();
				this.events.on('router.afterNavigate', () => this.updateConnectionLabel());
				this.events.on('theme.changed', theme => this.updateLogo(theme));
		}
		updateConnectionLabel() {
			const account = this.auth.getAccount() ?? {};
			const connection = account.selectedConnection ?? account.connections?.[0];
			this.connection.textContent = connection?.label ?? '';
		}
		updateLogo(theme) {
				this.logo.attr('src', Config.url(theme === 'dark' ? 'images/logo.dark.png' : 'images/logo.png'));
		}
}
