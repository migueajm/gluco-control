
import { CustomError } from "../../Error/custom_error.js";
import { FormError } from "../../Error/form_error.js";
import FormErrorManager from "../../Managers/FormErrorManager.js";

class HttpClientError extends CustomError {
  constructor(message, statusCode = null, statusText = '',) {
    super('HttpClientError', message, statusCode);
    this.statusCode = statusCode;
    this.statusText = statusText;
    this.stack = (new Error()).stack;
  }
}

/**
 * Clase para resolver peticiones HTTP.
 * @param {string} baseURL 'Url base.'
 */
export class HttpClient {
  constructor({
    baseURL = '',
    dispatcher = null,
    config = {},
    storage = null,
    onUnauthorized = null,
    toast = null,
    translator = null,
    redirected = true
  }) {
    this.dispatcher = dispatcher;
    this.config = config;
    this.storage = storage;
    this.onUnauthorized = onUnauthorized;
    this.toast = toast;
    this.translator = translator;
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    };
    this.errorfunction = null;
    this.form = null;
    this.btn = null;
    this.timeout = 30000;
    this.redirected = redirected;
  }

  /**
   * Realiza una solicitud HTTP con manejo de tiempo de espera.
   * @param {string} method - Método HTTP (GET, POST, etc.)
   * @param {string} endpoint - URL del endpoint
   * @param {object} [data=null] - Datos a enviar en la solicitud
   * @param {object} [customHeaders={}] - Encabezados personalizados
   * @returns {Promise} - Respuesta de la solicitud
   */
  async request(method, endpoint, data = null, customHeaders = {}) {
    this.dispatcher.emit(
      "http.request.started",
      {
        method,
        endpoint
      }
    );
    try {
      const oUrl = new URL(endpoint, 'https://127.0.0.1');
      if(!oUrl.searchParams.has('locale')){
        oUrl.searchParams.set('locale', this.storage?.get('language', 'en'));
      }
      endpoint = oUrl.pathname + oUrl.search;
      const url = `${this.baseURL}${endpoint}`;
      const options = {
        method,
        headers: { ...this.defaultHeaders, ...customHeaders },
      };

      if (data) {
        if (data instanceof FormData) {
          options.body = data;
          delete options.headers['Content-Type'];
        } else {
          options.body = JSON.stringify(data);
        }
      }
      const res = await this._fetchWithTimeout(url, options, this.timeout);
      this.dispatcher.emit("http.request.success", res);
      return res;
    } catch(error) {
      this.dispatcher.emit("http.request.error", error);
      if (this.errorfunction) {
        this.handleError(error, this.form, this.btn);
      }
      throw error;
    } finally {
      this.dispatcher.emit(
        "http.request.finished",
        {
          method,
          endpoint
        }
      );
    }
  }

  /**
   * Realiza la solicitud con manejo de timeout.
   * @param {string} url - URL del endpoint
   * @param {object} options - Opciones de la solicitud
   * @param {number} timeout - Tiempo máximo de espera en milisegundos
   * @returns {Promise} - Respuesta de la solicitud
   */
  async _fetchWithTimeout(url, options, timeout) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    options.signal = controller.signal;

    try {
      const response = await fetch(url, options);
      clearTimeout(timeoutId);
      const contentType = response.headers.get('Content-Type') || '';
      const contentDisposition = response.headers.get('content-disposition') || '';
      const isFile = contentType.includes('application/octet-stream') || contentType.includes('image/') || contentType.includes('application/pdf') || contentType.includes('application/zip') || contentDisposition.includes('attachment');
      const isJson = contentType.includes('application/json');
      let json = null;
      if (isJson) {
        json = await response.json();
      }
      if (!response.ok) {
        if (response.status === 401 && typeof this.onUnauthorized === 'function') {
          await this.onUnauthorized();
        }

        let message = json?.error ?? response.statusText;
        if (response.status < 500) {
          message = json?.message ?? json?.error ?? response.statusText;
          if (typeof message == 'object') {
            message = JSON.stringify(message);
          }
          if (json?.exception === 'FormException') {
            throw new FormError(json.formError, message);
          }
          if (json?.error && typeof json.error === 'object') {
            Object.keys(json.error).forEach(key => {
              if (key.includes('form') && typeof json.error[key] == 'object') {
                const form = document.querySelector('#' + key);
                if (form) {
                  const formErrorManager = new FormErrorManager(form);
                  Object.keys(json.error[key]).forEach(formKey => {
                    formErrorManager.showError(formKey, json.error[key][formKey]);
                  });
                }
              } else {
                this.toast.warning(json.error[key], 7000);
              }
            });
            throw new FormError(
              this.translator.get("badRequest"),
              this.translator.get("badRequestHint")
            );
          }
        }
        throw new HttpClientError(
          message,
          response.status,
          response.statusText
        );
      }
      if ((response.statusCode >= 300 && response.statusCode < 400) || response.redirected) {
        console.log('Redirect detected:', response.status);
        if(!this.redirected || (options.hasOwnProperty('redirected') && options.redirected)) return response?.url ?? response.headers.get('Location');
        if (response?.url) {
          window.location.href = response.url;
          return;
        }
        const location = response.headers.get('Location');
        if (location) {
          window.location.href = location;
          return;
        } else {
          console.warn('Redirect response without Location header.');
        }
      }
      if (isJson) {
        return json;
      }
      if (isFile) {
        const blob = await response.blob();
        return blob;
      }
      return await response.text();
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('FetchService Error:', error);
      if (error.name === 'AbortError') {
        throw new HttpClientError(
          this.translator.get('requestTimeout'),
          null,
          this.translator.get('requestTimeoutHint')
        );
      }
      if (error.name === 'TypeError') {
        throw new HttpClientError(
          this.translator.get('networkError'),
          null,
          error.message
        );
      }
		throw error;
    }
  }

  /**
   * Realiza una solicitud GET.
   * @param {string} endpoint - URL del endpoint
   * @param {object} [params={}] - Parámetros de la solicitud
   * @param {object} [headers={}] - Encabezados personalizados
   * @returns {Promise} - Respuesta de la solicitud
   */
  get(endpoint, params = {}, headers = {}) {
    const query = new URLSearchParams(params).toString();
    const urlWithQuery = query ? `${endpoint}?${query}` : endpoint;
    return this.request('GET', urlWithQuery, null, headers);
  }

  /**
   * Realiza una solicitud POST.
   * @param {string} endpoint - URL del endpoint
   * @param {object} data - Datos a enviar
   * @param {object} [headers={}] - Encabezados personalizados
   * @returns {Promise} - Respuesta de la solicitud
   */
  post(endpoint, data, headers = {}) {
    return this.request('POST', endpoint, data, headers);
  }

  /**
   * Realiza una solicitud PUT.
   * @param {string} endpoint - URL del endpoint
   * @param {object} data - Datos a enviar
   * @param {object} [headers={}] - Encabezados personalizados
   * @returns {Promise} - Respuesta de la solicitud
   */
  put(endpoint, data, headers = {}) {
    return this.request('PUT', endpoint, data, headers);
  }

  /**
   * Realiza una solicitud DELETE.
   * @param {string} endpoint - URL del endpoint
   * @param {object} [data=null] - Datos a enviar
   * @param {object} [headers={}] - Encabezados personalizados
   * @returns {Promise} - Respuesta de la solicitud
   */
  delete(endpoint, data = null, headers = {}) {
    return this.request('DELETE', endpoint, data, headers);
  }

  /**
   * Establece un encabezado global.
   * @param {string} key - Clave del encabezado
   * @param {string} value - Valor del encabezado
   */
  setHeader(key, value) {
    this.defaultHeaders[key] = value;
  }

  /**
   * Elimina un encabezado global.
   * @param {string} key - Clave del encabezado
   */
  removeHeader(key) {
    delete this.defaultHeaders[key];
  }

  /**
   * Establece un token de autenticación en los encabezados.
   * @param {string} token - Token de autenticación
   */
  setAuthToken(token) {
    this.setHeader('Authorization', `Bearer ${token}`);
  }

  removeAuthToken() {
    this.removeHeader('Authorization');
  }

  setErrorFunction(errorfunction) {
    if (typeof errorfunction != 'function') {
      throw new FunctionExpectedError(errorfunction);
    }
    return this.errorfunction = errorfunction;
  }

  handleError(...params) {
    if (!this.errorfunction) {
      console.warn('No error function is set.');
      return;
    }
    return this.errorfunction(...params);
  }

  /**
   * Para el manejo de errores de formularios utilizando el FormException
   * @param {HTMLFormElement} form
   */
  setForm(form) {
    if (form instanceof HTMLFormElement) {
      this.form = form;
    }
  }

  /**
   * @param {HTMLFormElement} form
   */
  setBtn(btn) {
    if (btn instanceof HTMLFormElement) {
      this.btn = btn;
    }
  }

  /**
  * @param {Number} timeout
  */
  setTimeout(timeout) {
    this.timeout = timeout;
  }

  /**
  * @param {Boolean} redirected
  */
  setRedirected(redirected) {
    this.redirected = redirected;
  }
}
