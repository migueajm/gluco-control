import Routes from "../Routes/Routes.js";
import keysApp from '../Core/const.js'

export default class Config {
    static version = window.APP_CONFIG?.version ?? "1";
    static baseUrl = String(window.APP_CONFIG?.baseUrl ?? "").replace(/\/+$/, "");
    static mainRoute = window.APP_CONFIG?.mainRoute ?? Routes.analytics;
    static panelRoute = window.APP_CONFIG?.panelRoute ?? Routes.analytics;

    static url(path = "") {
        const normalizedPath = String(path).replace(/^\/+/, "");
        return `${Config.baseUrl}/${normalizedPath}`;
    }

    static keys = keysApp;
}
