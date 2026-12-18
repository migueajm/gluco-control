import Component from "../../Core/Component.js";
import NavbarActions from "./Navbar/NavbarActions.js";

export default class PublicLayout extends Component {
  constructor(container, content) {
    super(container, "div");
    this.addClass("public-layout").append(
      new NavbarActions(container).addClass("public-layout-actions"),
      new Component(container, "main", "public-layout-content").append(content),
    );
  }
}
