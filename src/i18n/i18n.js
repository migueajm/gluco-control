import ImportManager from "../ImportManager.js";

const modules = [
  "common",
  "auth",
  "menu",
  "profile",
  "settings",
  "messages",
  "analytics",
  "accounts",
  "event",
  "permissions",
  "errors",
  "datatable",
  "showcode",
  "validation",
  "product",
  "exhibitor",
];

const languages = ["es", "en"];

const loadedModules = await Promise.all(
  modules.map((name) => ImportManager.load(`./i18n/${name}.js`))
);

const translations = Object.fromEntries(
  languages.map((lang) => [
    lang,
    Object.assign(
      {},
      ...loadedModules.map((mod) => mod.default?.[lang] || {})
    ),
  ])
);

export default translations;
