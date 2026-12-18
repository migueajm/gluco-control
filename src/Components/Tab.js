import Component from "../Core/Component.js";
import Loading from "./Loading.js";

export default class Tab extends Component {
  static nextId = 0;
  /**
   * @param {import('../Models/TabModel.js').TabModel | Object} [options]
   */
  constructor(container, {
    id = `tabs-${++Tab.nextId}`,
    tabs = [],
    activeTab = tabs[0]?.id,
    pageHeader = null,
    onChange = null
  } = {}) {
    super(container, "div");
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error("Invalid tabs container id.");
    this.id(id);
    this.tabs = new Map();
    this.activeTab = null;
    this.pageHeader = pageHeader;
    this.onChange = onChange;
    this.initialized = false;
    this.navigation = new Component(container, "div",
      "nav",
      "nav-tabs",
      "flex-nowrap",
      "overflow-auto",
      'sticky'
    ).attr("role", "tablist");
    this.panels = new Component(container, "div", "tab-content", "pt-3");
    tabs.forEach(definition => {
      if (!/^[a-zA-Z0-9_-]+$/.test(definition.id ?? "") || this.tabs.has(definition.id)) {
        throw new Error(
          "Each tab requires a unique id containing letters, numbers, underscores or hyphens."
        );
      }
      const triggerId = `${id}-${definition.id}-tab`;
      const panelId = `${id}-${definition.id}-panel`;
      const button = new Component(container, "button", "nav-link", "text-nowrap")
        .id(triggerId)
        .attr("type", "button")
        .attr("role", "tab")
        .attr("data-bs-toggle", "tab")
        .attr("data-bs-target", `#${panelId}`)
        .attr("aria-controls", panelId)
        .attr("aria-selected", "false")
        .attr("tabindex", "-1");
      if (definition.labelKey) button.translate(definition.labelKey);
      else button.text(definition.label ?? definition.id);
      definition.content ??= new Loading(container);
      const panel = new Component(container, "div", "tab-pane")
        .id(panelId)
        .attr("role", "tabpanel")
        .attr("aria-labelledby", triggerId)
        .attr("tabindex", "0")
        .append(definition.content);
      button.on("shown.bs.tab", () => this.activate(definition.id));
      this.tabs.set(definition.id, { definition, button, panel });
      this.navigation.append(button);
      this.panels.append(panel);
    });
    if (tabs.length) {
      const selected = this.tabs.get(activeTab);
      if (!selected) throw new Error(`Unknown active tab: ${activeTab}`);
      selected.button.addClass("active").attr("aria-selected", "true").attr("tabindex", "0");
      selected.panel.addClass("active", "show");
      this.activeTab = activeTab;
    }
    this.append(this.navigation, this.panels);
  }

  mount() {
    if (!this.initialized) {
      this.initialized = true;
      if (this.activeTab !== null) this.activate(this.activeTab);
    }
    return super.mount();
  }

  select(id) {
    const tab = this.tabs.get(id);
    if (!tab) throw new Error(`Unknown tab: ${id}`);
    bootstrap.Tab.getOrCreateInstance(tab.button.element).show();
    return this;
  }
  /**
   * @param {string} id
   * @param {import('../Core/Component.js').Component|HTMLElement|string} content
   * @returns {this}
   */
  setContent(id, content) {
    const tab = this.tabs.get(id);
    if (!tab) throw new Error(`Unknown tab: ${id}`);
    tab.definition.content = content;
    tab.panel.element.replaceChildren();
    if (content !== undefined && content !== null) {
      tab.panel.append(content);
    }
    if (this.activeTab === id) {
      this.adjustTables(tab.panel.element);
    }
    return this;
  }

  activate(id) {
    const tab = this.tabs.get(id);
    this.activeTab = id;
    this.tabs.forEach(({ button }, tabId) => button.attr("tabindex", tabId === id ? "0" : "-1"));
    this.pageHeader?.setActions(tab.definition.actions ?? []);
    // The shown event fires after Bootstrap makes the panel visible.
    this.adjustTables(tab.panel.element);
    const detail = { id, content: tab.definition.content, panel: tab.panel.element, actions: tab.definition.actions ?? [] };
    tab.definition.onShow?.(detail);
    this.onChange?.(detail);
  }

  adjustTables(panel) {
    if (!globalThis.DataTable?.isDataTable) return;
    panel.querySelectorAll("table").forEach(element => {
      if (!DataTable.isDataTable(element)) return;
      const api = new DataTable.Api(element);
      api.columns.adjust();
      api.responsive?.recalc();
    });
  }

  destroy() {
    this.tabs.forEach(({ button }) => bootstrap.Tab.getInstance(button.element)?.dispose());
    this.element.remove();
  }
}
