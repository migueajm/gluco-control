import Component from "../Core/Component.js";

export default class Card extends Component {
  constructor(container, header = false) {
    super(container, "div");
    this.addClass("card");
    this.body = new Component(container, "div")
      .addClass("card-body");
    this.append(this.body);
    this.header = header
  }
  title(text, translate = false, spanText = null) {
    const title = new Component(this.container, "h5")
      .addClass("card-title");
    translate
      ? title.translate(text)
      : title.text(text);
    const header = new Component(this.container, "div")
      .addClass("card-header")
      .append(title);
    if(spanText) {
      header.append(
        new Component(this.container, 'span', 'card-title-span')
          .append(spanText)
      )
    }
    this.prepend(this.header ? header : title);
    return this;
  }
  content(content, ...classes) {
    const wrapper = new Component(this.container, "div");
    if (classes.length) {
      wrapper.addClass(...classes);
    }
    if (typeof content === "string") {
      wrapper.html(content);
    } else {
      if(Array.isArray(content)){
        wrapper.append(...content);
      } else wrapper.append(content);
    }
    this.body.append(wrapper);
    return this;
  }
}
