import Component from "../Core/Component.js";
import FloatingActions from "./FloatingActions.js";

export default class PageHeader extends Component {
  static nextId = 0;

  constructor(container, {
    id = `page-header-${++PageHeader.nextId}`,
    title = "",
    titleKey = null,
    description = "",
    descriptionKey = null,
    eyebrow = "",
    eyebrowKey = null,
    actions = [],
    actionsLabelKey = "actions"
  } = {}) {
    super(container, "header", "hero", "page-header");
    this.id(id);
    this.actionsId = `${id}-actions`;
    this.actionsLabelKey = actionsLabelKey;
    const content = new Component(container, "div");
    if (eyebrow || eyebrowKey) {
      this.eyebrow = this.createText("span", eyebrow, eyebrowKey, "hero-eyebrow");
      content.append(this.eyebrow);
    }
    this.title = this.createText("h1", title, titleKey);
    content.append(this.title);
    if (description || descriptionKey) {
      this.description = this.createText("p", description, descriptionKey);
      content.append(this.description);
    }
    this.append(content);
    this.setActions(actions);
  }

  setActions(actions = []) {
    this.floatingActions?.destroy();
    this.floatingActions = null;
    this.removeClass("page-header--floating-actions");
    if (actions.length) {
      this.addClass("page-header--floating-actions");
      this.floatingActions = new FloatingActions(this.container, {
        id: this.actionsId,
        labelKey: this.actionsLabelKey,
        actions
      });
      this.floatingActions.removeClass("dropup").addClass("dropdown");
      this.append(this.floatingActions);
    }
    return this;
  }

  createText(tag, text, translationKey, ...classes) {
    const component = new Component(this.container, tag, ...classes);
    return translationKey ? component.translate(translationKey) : component.text(text);
  }

  destroy() {
    this.floatingActions?.destroy();
    this.element.remove();
  }

  setTitle(text, translationKey = null)
  {
    translationKey
      ? this.title.translate(translationKey)
      : this.title.text(text);
  }
  setEyebrow(text, translationKey = null)
  {
    if(!this.eyebrow) this.eyebrow = this.createText('span', '');
    translationKey
      ? this.eyebrow.translate(translationKey)
      : this.eyebrow.text(text);
  }
  setDescription(text, translationKey = null)
  {
    if(!this.description) this.description = this.createText('p', '');
    translationKey
      ? this.description.translate(translationKey)
      : this.description.text(text);
  }
}
