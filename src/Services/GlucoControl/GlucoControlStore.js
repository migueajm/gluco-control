import StorageManager from "../../Core/Store/StorageManager.js";
import LocalStorageDriver from "../../Core/Store/Drivers/LocalStorageDriver.js";
import JsonEncoder from "../../Core/Store/Encoders/JsonEncoder.js";

/** Local repository with schema versioning and referential integrity. */
export default class GlucoControlStore {
	static KEY = "glucocontrol:data";
	static VERSION = 1;
	static TABLES = ["patients", "glucoseGoals", "bloodPressureGoals", "glucose", "bloodPressure"];

	constructor(storage = new StorageManager({
		namespace: "glucocontrol",
		driver: new LocalStorageDriver(),
		encoder: new JsonEncoder()
	})) {
		this.storage = storage;
		this.state = this.read();
	}

	emptyState() {
		return { version: GlucoControlStore.VERSION, updatedAt: new Date().toISOString(), ...Object.fromEntries(GlucoControlStore.TABLES.map(key => [key, []])) };
	}

	read() {
		const state = this.storage.get(GlucoControlStore.KEY, null);
		if (state == null) return this.emptyState();
		if (!state || typeof state !== "object" || !Array.isArray(state.patients)) throw new Error("El almacenamiento de GlucoControl está dañado.");
		if ((state.version ?? 0) > GlucoControlStore.VERSION) throw new Error("El formato de datos es más reciente que esta versión de GlucoControl.");
		const migrated = { ...this.emptyState(), ...state, version: GlucoControlStore.VERSION };
		GlucoControlStore.TABLES.forEach(key => { if (!Array.isArray(migrated[key])) migrated[key] = []; });
		return migrated;
	}

	commit(next = this.state) {
		next.updatedAt = new Date().toISOString();
		next.version = GlucoControlStore.VERSION;
		try {
			this.storage.set(GlucoControlStore.KEY, next);
		} catch (error) {
			throw new Error("No se pudieron guardar los datos. El almacenamiento local puede estar lleno o deshabilitado.", { cause: error });
		}
		this.state = next;
		return next;
	}

	all(table) {
		this.assertTable(table);
		return this.state[table].map(row => ({ ...row }));
	}
	find(table, id) { return this.all(table).find(row => row.id === id) ?? null; }
	assertTable(table) { if (!GlucoControlStore.TABLES.includes(table)) throw new Error(`Colección desconocida: ${table}`); }
	getPreference(key, fallback = null) { return this.storage.get(`preference:${key}`, fallback); }
	setPreference(key, value) { return this.storage.set(`preference:${key}`, value); }
	uid() { return globalThis.crypto?.randomUUID?.() ?? `gc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`; }
	
	save(table, value) {
		this.assertTable(table);
		const now = new Date().toISOString();
		const id = value.id || this.uid();
		const existing = this.state[table].find(row => row.id === id);
		const record = { ...existing, ...value, id, createdAt: existing?.createdAt ?? value.createdAt ?? now, updatedAt: now };
		if (typeof record.active === "string") record.active = record.active === "true";
		this.validate(table, record);
		const rows = this.state[table].filter(row => row.id !== id);
		rows.push(record);
		this.commit({ ...this.state, [table]: rows });
		return { ...record };
	}

	validate(table, row) {
		const required = (key, label) => { if (row[key] == null || String(row[key]).trim() === "") throw new Error(`${label} es obligatorio.`); };
		const numeric = (key, label, allowZero = false) => {
			if (row[key] == null || row[key] === "") throw new Error(`${label} es obligatorio.`);
			const value = Number(row[key]);
			if (!Number.isFinite(value) || (allowZero ? value < 0 : value <= 0)) throw new Error(`${label} debe ser un número ${allowZero ? "no negativo" : "mayor que cero"}.`);
			row[key] = value;
		};
		if (table === "patients") {
			required("firstName", "El nombre");
			for (const key of ["weight", "height"]) if (row[key] !== null && row[key] !== "" && row[key] !== undefined) numeric(key, key === "weight" ? "El peso" : "La estatura");
			if (row.birthDate && (Number.isNaN(Date.parse(`${row.birthDate}T00:00:00`)) || !/^\d{4}-\d{2}-\d{2}$/.test(row.birthDate))) throw new Error("La fecha de nacimiento no es válida.");
		}
		if (["glucoseGoals", "bloodPressureGoals", "glucose", "bloodPressure"].includes(table)) {
			required("patientId", "El paciente");
			if (!this.find("patients", row.patientId)) throw new Error("El paciente seleccionado ya no existe.");
		}
		if (table === "glucoseGoals") {
			required("name", "El nombre de la meta"); numeric("min", "El mínimo", true); numeric("max", "El máximo", true);
			if (row.min > row.max) throw new Error("El valor mínimo no puede superar al máximo.");
		}
		if (table === "bloodPressureGoals") {
			numeric("systolicMin", "La sistólica mínima", true); numeric("systolicMax", "La sistólica máxima", true);
			numeric("diastolicMin", "La diastólica mínima", true); numeric("diastolicMax", "La diastólica máxima", true);
			numeric("pulseMin", "El pulso mínimo", true); numeric("pulseMax", "El pulso máximo", true);
			for (const [min, max, label] of [["systolicMin", "systolicMax", "sistólica"], ["diastolicMin", "diastolicMax", "diastólica"], ["pulseMin", "pulseMax", "pulso"]]) if (row[min] > row[max]) throw new Error(`El mínimo de ${label} no puede superar al máximo.`);
		}
		if (["glucoseGoals", "bloodPressureGoals"].includes(table) && row.effectiveFrom && !/^\d{4}-\d{2}-\d{2}$/.test(row.effectiveFrom)) throw new Error("La fecha de vigencia debe usar el formato AAAA-MM-DD.");
		if (["glucose", "bloodPressure"].includes(table)) {
			required("date", "La fecha"); required("time", "La hora");
			const parsedDate = new Date(`${row.date}T00:00:00`);
			const normalizedDate = `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, "0")}-${String(parsedDate.getDate()).padStart(2, "0")}`;
			if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date) || Number.isNaN(parsedDate.getTime()) || normalizedDate !== row.date) throw new Error("La fecha debe ser una fecha válida con formato AAAA-MM-DD.");
			if (!/^\d{2}:\d{2}$/.test(row.time) || Number(row.time.slice(0, 2)) > 23 || Number(row.time.slice(3)) > 59) throw new Error("La hora debe tener el formato HH:MM.");
		}
		if (table === "glucose") { numeric("value", "La glucosa"); required("type", "El tipo de medición"); }
		if (table === "bloodPressure") { ["systolic", "diastolic", "pulse"].forEach(key => numeric(key, key === "systolic" ? "La sistólica" : key === "diastolic" ? "La diastólica" : "El pulso")); }
	}

	remove(table, id) {
		this.assertTable(table);
		if (table === "patients") {
			const next = { ...this.state };
			next.patients = next.patients.filter(item => item.id !== id);
			for (const related of ["glucoseGoals", "bloodPressureGoals", "glucose", "bloodPressure"]) next[related] = next[related].filter(item => item.patientId !== id);
			this.commit(next);
			return;
		}
		this.commit({ ...this.state, [table]: this.state[table].filter(item => item.id !== id) });
	}

	clearAll() { this.commit(this.emptyState()); }
	backup() { return structuredClone(this.state); }
	restore(data) {
		if (!data || data.version !== GlucoControlStore.VERSION || GlucoControlStore.TABLES.some(key => !Array.isArray(data[key]))) throw new Error("El respaldo no tiene el formato esperado.");
		const original = this.state;
		this.state = { ...this.emptyState(), ...structuredClone(data) };
		try {
			for (const table of GlucoControlStore.TABLES) {
				const ids = new Set();
				for (const row of this.state[table]) {
					if (!row.id || ids.has(row.id)) throw new Error(`La colección ${table} contiene identificadores vacíos o duplicados.`);
					ids.add(row.id);
					this.validate(table, row);
				}
			}
			for (const [table, goalTable] of [["glucose", "glucoseGoals"], ["bloodPressure", "bloodPressureGoals"]]) {
				for (const measurement of this.state[table]) {
					if (measurement.goalId && !measurement.goalSnapshot && !this.state[goalTable].some(goal => goal.id === measurement.goalId && goal.patientId === measurement.patientId)) throw new Error(`La medición ${measurement.id} referencia una meta inexistente.`);
				}
			}
			this.commit();
		} catch (error) { this.state = original; throw error; }
	}

	mergeBackup(data, strategy = "add") {
		if (!["add", "update", "skip"].includes(strategy)) throw new Error("Estrategia de importación no válida.");
		if (!data || data.version !== GlucoControlStore.VERSION || GlucoControlStore.TABLES.some(key => !Array.isArray(data[key]))) throw new Error("El respaldo no tiene el formato esperado.");
		const candidate = structuredClone(this.state);
		let added = 0, updated = 0, skipped = 0;
		for (const table of GlucoControlStore.TABLES) {
			for (const row of data[table]) {
				const index = candidate[table].findIndex(item => item.id === row.id);
				if (index >= 0 && strategy === "skip") { skipped++; continue; }
				if (index >= 0 && strategy === "add") throw new Error(`El identificador ${row.id} ya existe en ${table}. Elige actualizar u omitir duplicados.`);
				if (index >= 0) { candidate[table][index] = structuredClone(row); updated++; }
				else { candidate[table].push(structuredClone(row)); added++; }
			}
		}
		this.restore(candidate);
		return { added, updated, skipped };
	}
}
