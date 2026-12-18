import Row from "../Row.js";
import Col from "../Col.js";
import Component from "../../Core/Component.js";
import NavbarActions from "./Navbar/NavbarActions.js";

export default class AuthLayout extends Component {

  constructor(container, content) {
    super(container, 'div');
	this.addClass('container-fluid', 'auth-layout')
      .addClass(
        "vh-100",
        "d-flex",
        "align-items-center",
        "justify-content-center"
      )
      .append(
		new NavbarActions(container).addClass('auth-actions'),
        new Row(container)
          .addClass(
            "w-100",
            "justify-content-center"
          )
          .append(
            new Col(container)
              .xs(12)
              .sm(10)
              .md(6)
              .lg(4)
              .append(
                content
              )
          )
      )
  }
}
