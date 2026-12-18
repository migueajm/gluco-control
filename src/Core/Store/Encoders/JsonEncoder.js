import Encoder from "../Encoder.js";

/** JSON serialization for structured values stored by StorageManager. */
export default class JsonEncoder extends Encoder {
	encode(value) {
		return JSON.stringify(value);
	}

	decode(value) {
		try {
			return JSON.parse(value);
		} catch (error) {
			throw new Error("Stored data contains invalid JSON.", { cause: error });
		}
	}
}
