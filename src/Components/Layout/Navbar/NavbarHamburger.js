import Component from "../../../Core/Component.js";
import Button from "../../Button.js";
import Icon from "../../Icon.js";

export default class NavbarHamburger extends Component {
  constructor(container) {
    super(
      container,
      new Button(
        container,
        "",
        "light"
      )
		.attr('type', 'button')
		.attr('aria-label', 'Menu')
        .append(
          new Icon(
            container,
            "bi-list"
          )
        )
        .on(
          "click",
          () => this.layout.toggleSidebar()
        )
    );
  }
}
