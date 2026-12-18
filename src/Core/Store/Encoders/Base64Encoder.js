import Encoder from "../Encoder.js";

export default class Base64Encoder extends Encoder {
	constructor() {
		super();
		this.encoder = new TextEncoder();
		this.decoder = new TextDecoder();
	}
	encode(value) {
		const wrapped = {
			t: typeof value,
			v: value
		};
		const json = JSON.stringify(wrapped);
		const bytes = this.encoder.encode(json);
		const binary = Array.from(bytes).map(byte => String.fromCharCode(byte)).join('');
		return btoa(binary);
	}

	decode(value) {
		try {
      const binary = atob(value);
      const bytes = new Uint8Array([...binary].map(ch => ch.charCodeAt(0)));
      const json = this.decoder.decode(bytes);
      const { t, v } = JSON.parse(json);
      if (t === 'number') return Number(v);
      if (t === 'boolean') return v === true || v === 'true';
      return v;
    } catch (e) {
      console.warn('Error decoding SecureStorage value:', e);
      return null;
    }
	}
}