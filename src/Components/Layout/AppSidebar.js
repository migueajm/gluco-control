import Sidebar from "../Navigation/Sidebar.js";
import Component from "../../Core/Component.js";
import Icon from "../Icon.js";
import Modal from "../Modal.js";
import Config from "../../Core/Config.js";

export default class AppSidebar extends Component {
  constructor(container) {
    const sidebar = new Sidebar(container, { className: "bg-body-tertiary" });
    super(container, sidebar);
    this.addClass("app-sidebar");

    this.authController = container.get("controller.auth");
    this.sidebarService = container.get("service.sidebar");
    const auth = container.get("manager.auth");
    this.account = auth.getAccount() ?? {};
    this.groups = [];
    this.sidebar = sidebar;

    sidebar.containerElement.element.prepend(this.header().mount());
    sidebar.containerElement.append(this.footer());
    this.events.on("sidebar.changed", (open) => this.setVisible(open));
    this.events.on("router.afterNavigate", (route) => this.updateActive(route?.name));
    this.events.on("theme.changed", (theme) => this.updateLogo(theme));
    this.loadMenu();
    this.setVisible(this.layout.isSidebarOpen());
  }

  async loadMenu() {
    try {
      const response = await this.sidebarService.menu();
      this.groups = response?.data?.groups ?? [];
      this.sidebar.menu.html("");
      this.sidebar.addItems(this.menuItems());
      this.updateActive(this.router.currentRoute?.name);
    } catch (error) {
      this.groups = [];
      this.sidebar.menu.html("");
    }
  }

  menuItems() {
    return this.groups.flatMap((group) => [ 
      this.createGroupLabel(group.label),
      ...group.items.map((item) => this.createItem(item)),
    ]);
  }

  createGroupLabel(label) {
    return new Component(this.container, "li", "app-sidebar-group-label")
      .attr("role", "presentation")
      .append(new Component(this.container, "span").translate(label));
  }

  header() {
    this.logo = new Component(this.container, "img", "app-sidebar-logo").attr("alt", window.APP_CONFIG.appName);
    this.updateLogo(this.theme.getCurrentTheme());
    return new Component(this.container, "header", "app-sidebar-header").append(
      new Component(this.container, "div", "app-sidebar-brand").append(
        this.logo,
        new Component(this.container, "span").translate("navigation"),
      ),
      new Component(this.container, "button", "app-sidebar-close")
        .attr("type", "button")
        .attr("aria-label", this.translator.get("close"))
        .append(new Icon(this.container, "bi-x-lg"))
        .on("click", () => this.layout.closeSidebar()),
    );
  }

  footer() {
    const name = [this.account.firstName, this.account.lastName].filter(Boolean).join(" ") || this.account.email || "";
    const initial = (name.trim()[0] || "U").toUpperCase();
    return new Component(this.container, "footer", "app-sidebar-footer").append(
      new Component(this.container, "div", "app-sidebar-account").append(
        new Component(this.container, "span", "app-sidebar-avatar").text(initial),
        new Component(this.container, "span", "app-sidebar-account-copy").append(
          new Component(this.container, "strong").text(name),
          new Component(this.container, "small").text(this.account.company || ""),
        ),
      ),
      new Component(this.container, "button", "app-sidebar-logout")
        .attr("type", "button")
        .append(new Icon(this.container, "bi-box-arrow-right"), new Component(this.container, "span").translate("logout"))
        .on("click", () => this.confirmLogout()),
    );
  }

  createItem(item) {
    const link = new Component(this.container, "a", "nav-link", "d-flex", "align-items-center", "gap-2")
      .on("click", (event) => {
        event.preventDefault();
        this.layout.closeSidebar();
        this.router.navigate(item.route);
      })
      .attr("href", `#${this.router.collection.findByName(item.route)?.path ?? ""}`)
      .attr("data-route", item.route)
      .append(
        new Component(this.container, "i", "bi", item.icon),
        this.moduleLabel(item.label),
      );
    return new Component(this.container, "li", "nav-item").append(link);
  }

  moduleLabel(label) {
    const span = new Component(this.container, "span");
    if (typeof label === "string") return span.translate(label);
    const update = () => span.text(label?.[this.translator.getCurrentLanguage()] ?? label?.es ?? "");
    update();
    this.events.on("language.changed", update);
    return span;
  }

  updateActive(routeName) {
    this.sidebar.menu.element.classList.toggle("d-none", routeName === Config.mainRoute);
    this.element.querySelectorAll(".nav-link").forEach((link) =>
      link.classList.toggle("active", (
        link.dataset.route === routeName || routeName.includes(link.dataset.route)
      )),
    );
  }

  updateLogo(theme) {
    this.logo?.attr("src", Config.url(theme === "dark" ? "images/logo.dark.png" : "images/logo.png"));
  }

  async confirmLogout() {
    if (this.logoutConfirmationOpen) return;
    this.logoutConfirmationOpen = true;
    const body = new Component(this.container, "div", "logout-confirmation").append(
      new Component(this.container, "span").append(new Icon(this.container, "bi-box-arrow-right")),
      new Component(this.container, "div").append(
        new Component(this.container, "p").translate("logoutConfirmMessage"),
        new Component(this.container, "small").translate("logoutConfirmHint"),
      ),
    );
    const modal = new Modal(this.container, {
      id: "logout-confirmation-modal",
      titleKey: "logoutConfirmTitle",
      body,
      closeTextKey: "cancel",
      actionTextKey: "logout",
      className: "logout-modal",
    });
    const closed = new Promise((resolve) =>
      modal.element.addEventListener("hidden.bs.modal", () => {
        modal.destroy();
        resolve();
      }, { once: true }),
    );
    const confirmed = await modal.show();
    await closed;
    this.logoutConfirmationOpen = false;
    if (confirmed) {
      this.layout.closeSidebar();
      await this.authController.logout();
    }
  }

  setVisible(open) {
    this.element.classList.toggle("show", open);
    document.body.classList.toggle("sidebar-open", open);
    return this;
  }
}
