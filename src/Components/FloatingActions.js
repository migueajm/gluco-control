import Component from "../Core/Component.js";
import Icon from "./Icon.js";

export default class FloatingActions extends Component {
  constructor(container, { id, labelKey = "actions", actions = [] }) {
    super(container, "div", "floating-actions", "dropup");
    this.trigger = new Component(container, "button", "btn", "btn-outline-primary", "floating-actions-trigger")
      .attr("type", "button")
      .attr("id", `${id}-trigger`)
      .attr("data-bs-toggle", "dropdown")
      .attr("aria-expanded", "false")
      .attr("aria-controls", `${id}-menu`)
      .append(
        new Icon(container, "bi-plus-circle").attr("aria-hidden", "true"),
        new Component(container, "span", "floating-actions-label").translate(labelKey)
      );
    this.menu = new Component(container, "ul", "dropdown-menu", "dropdown-menu-end")
      .id(`${id}-menu`)
      .attr("aria-labelledby", `${id}-trigger`);
    actions.forEach(action => this.addAction(action));
    this.append(this.trigger, this.menu);
  }

  addAction({ labelKey, icon = "bi-plus-lg", onClick, id = null }) {
    const button = new Component(this.container, "button", "dropdown-item")
      .id(id ?? `floating-action-button-${crypto.randomUUID()}`)
      .attr("type", "button")
      .append(
        new Icon(this.container, icon).attr("aria-hidden", "true"),
        new Component(this.container, "span").translate(labelKey)
      )
      .on("click", event => {
        bootstrap.Dropdown.getInstance(this.trigger.element)?.hide();
        onClick?.(event);
      });
    this.menu.append(new Component(this.container, "li").append(button));
    return this;
  }

  destroy() {
    bootstrap.Dropdown.getInstance(this.trigger.element)?.dispose();
    this.element.remove();
  }
}
