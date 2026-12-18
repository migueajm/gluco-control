import GlucoPage from "./GlucoPage.js";
import ExcelExporter from "../../Services/ExcelExporter.js";
import GlucoControlStore from "../../Services/GlucoControl/GlucoControlStore.js";
import StorageManager from "../../Core/Store/StorageManager.js";
import MemoryStorageDriver from "../../Core/Store/Drivers/MemoryStorageDriver.js";
import JsonEncoder from "../../Core/Store/Encoders/JsonEncoder.js";
import StatisticsService from "../../Services/GlucoControl/StatisticsService.js";

const SHEETS = [
	["Pacientes", "patients", ["id", "firstName", "lastName", "birthDate", "sex", "weight", "height", "diabetesType", "notes", "active", "createdAt", "updatedAt"]],
	["Metas glucosa", "glucoseGoals", ["id", "patientId", "name", "type", "min", "max", "unit", "description", "active", "effectiveFrom", "createdAt", "updatedAt"]],
	["Metas presión", "bloodPressureGoals", ["id", "patientId", "systolicMin", "systolicMax", "diastolicMin", "diastolicMax", "pulseMin", "pulseMax", "active", "effectiveFrom", "createdAt", "updatedAt"]],
	["Glucosa", "glucose", ["id", "patientId", "date", "time", "value", "type", "goalId", "goalSnapshot", "notes", "createdAt", "updatedAt"]],
	["Presión arterial", "bloodPressure", ["id", "patientId", "date", "time", "systolic", "diastolic", "pulse", "goalId", "goalSnapshot", "arm", "position", "timeOfDay", "conditions", "notes", "createdAt", "updatedAt"]]
];

export default class DataPage extends GlucoPage {
	async mount() {
		const root = this.root();
		root.html(`${this.heading("DATOS", "Importación y exportación", "Descarga un archivo Excel con las entidades y sus identificadores o crea un respaldo JSON completo.")}<div class="gc-content-grid"><section class="gc-panel"><h2><i class="bi bi-download me-2"></i>Exportar información</h2><p class="text-muted">Las hojas vacías se incluyen para conservar la estructura. Las mediciones conservan una copia de la meta vigente.</p><label class="form-label" for="gc-export-scope">Alcance</label><select id="gc-export-scope" class="form-select mb-3"><option value="all">Todos los pacientes</option><option value="active">Paciente activo</option></select><div class="gc-history-filters mb-3"><label class="form-label">Desde<input class="form-control" id="gc-export-from" type="date"></label><label class="form-label">Hasta<input class="form-control" id="gc-export-to" type="date"></label></div><div class="d-flex flex-wrap gap-2"><button class="btn btn-primary" id="gc-export-xlsx"><i class="bi bi-file-earmark-excel me-1"></i>Exportar Excel</button><button class="btn btn-outline-primary" id="gc-export-json">Descargar respaldo JSON completo</button></div></section><section class="gc-panel"><h2><i class="bi bi-upload me-2"></i>Importar respaldo</h2><p class="text-muted">Selecciona un respaldo JSON de GlucoControl o un Excel generado por esta aplicación. Se mostrará una vista previa con validación antes de aplicar cambios.</p><input class="form-control mb-3" type="file" id="gc-import-file" accept=".json,.xlsx,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"><div id="gc-import-preview" aria-live="polite"></div></section></div><div class="gc-notice mt-3"><i class="bi bi-exclamation-triangle"></i><span>Los datos viven en el almacenamiento local de este navegador. Exporta respaldos periódicamente. LocalStorage no cifra los datos ni controla quién usa el dispositivo.</span></div>`);
		root.qs("#gc-export-xlsx").addEventListener("click", () => {
			try {
				const scope = root.qs("#gc-export-scope").value, patientId = this.app.selectedPatientId;
				if (scope === "active" && !patientId) throw new Error("Selecciona un paciente para exportar sus datos.");
				const from = root.qs("#gc-export-from").value, to = root.qs("#gc-export-to").value;
				const records = table => this.store.all(table).filter(row => (scope !== "active" || (table === "patients" ? row.id === patientId : row.patientId === patientId)) && (!["glucose", "bloodPressure"].includes(table) || ((!from || row.date >= from) && (!to || row.date <= to))));
				const sheets = SHEETS.map(([name, table, headers]) => ({ name, data: records(table), headers }));
				const glucoseRows = records("glucose"), pressureRows = records("bloodPressure");
				const glucoseStat = StatisticsService.summarize(glucoseRows.map(item => item.value));
				const pressureStat = StatisticsService.summarize(pressureRows.map(item => item.systolic));
				sheets.push({ name: "Resumen estadístico", data: [{ metric: "Glucosa promedio (mg/dL)", value: glucoseStat.average ?? "" }, { metric: "Glucosa mínima (mg/dL)", value: glucoseStat.min ?? "" }, { metric: "Glucosa máxima (mg/dL)", value: glucoseStat.max ?? "" }, { metric: "Mediciones de glucosa", value: glucoseStat.count }, { metric: "Sistólica promedio (mmHg)", value: pressureStat.average ?? "" }, { metric: "Mediciones de presión", value: pressureStat.count }], headers: ["metric", "value"] });
				sheets.push({ name: "Información del respaldo", data: [{ schemaVersion: GlucoControlStore.VERSION, exportedAt: new Date().toISOString(), scope: scope === "active" ? patientId : "all", from, to, localOnly: true }], headers: ["schemaVersion", "exportedAt", "scope", "from", "to", "localOnly"] });
				ExcelExporter.exportMultiple(sheets, "glucocontrol-respaldo");
			} catch (error) { alert(error.message); }
		});
		root.qs("#gc-export-json").addEventListener("click", () => {
			const blob = new Blob([JSON.stringify(this.store.backup(), null, 2)], { type: "application/json" });
			this.download(blob, `glucocontrol-respaldo-${new Date().toISOString().slice(0, 10)}.json`);
		});
		root.qs("#gc-import-file").addEventListener("change", async event => {
			const file = event.target.files?.[0], preview = root.qs("#gc-import-preview"); if (!file) return;
			try {
				let backup;
				if (file.name.toLowerCase().endsWith(".json")) backup = JSON.parse(await file.text());
				else backup = this.readWorkbook(await file.arrayBuffer());
				const summary = SHEETS.map(([name, table]) => `${name}: ${(backup[table] ?? []).length}`).join(" · ");
				const verifier = new GlucoControlStore(new StorageManager({ namespace: "glucocontrol-preview", driver: new MemoryStorageDriver(), encoder: new JsonEncoder() }));
				verifier.restore(backup);
				preview.innerHTML = `<div class="alert alert-info"><strong>Vista previa validada</strong><p class="mb-2">${summary}</p><label class="form-label" for="gc-import-strategy">Estrategia</label><select class="form-select form-select-sm mb-2" id="gc-import-strategy"><option value="add">Agregar; falla si encuentra identificadores duplicados</option><option value="update">Actualizar los identificadores existentes y agregar nuevos</option><option value="skip">Omitir identificadores duplicados</option><option value="replace">Reemplazar todo después de crear un respaldo</option></select><button class="btn btn-primary btn-sm" id="gc-import-confirm">Aplicar importación</button></div>`;
				preview.querySelector("#gc-import-confirm").addEventListener("click", () => {
					const strategy = preview.querySelector("#gc-import-strategy").value;
					if (!confirm(strategy === "replace" ? "Se descargará primero un respaldo actual y luego se reemplazarán todos los datos locales. ¿Continuar?" : "¿Aplicar estos registros a los datos locales?")) return;
					if (strategy === "replace") this.download(new Blob([JSON.stringify(this.store.backup(), null, 2)], { type: "application/json" }), `glucocontrol-previo-importacion-${Date.now()}.json`);
					try { const result = strategy === "replace" ? (this.store.restore(backup), { added: SHEETS.reduce((n, [, key]) => n + backup[key].length, 0), updated: 0, skipped: 0 }) : this.store.mergeBackup(backup, strategy); preview.innerHTML = `<div class="alert alert-success">Importación terminada: ${result.added} agregados, ${result.updated} actualizados y ${result.skipped} omitidos.</div>`; this.app.refresh(); }
					catch (error) { preview.innerHTML = `<div class="alert alert-danger">${this.escape(error.message)}</div>`; }
				});
			} catch (error) { preview.innerHTML = `<div class="alert alert-danger">Archivo inválido: ${this.escape(error.message)}</div>`; }
		});
		return root.mount();
	}

	readWorkbook(buffer) {
		if (!globalThis.XLSX) throw new Error("No se encontró la biblioteca local SheetJS.");
		const workbook = XLSX.read(buffer, { type: "array", cellDates: false });
		for (const [name] of SHEETS) if (!workbook.SheetNames.includes(name)) throw new Error(`Falta la hoja requerida: ${name}.`);
		if (!workbook.SheetNames.includes("Resumen estadístico")) throw new Error("Falta la hoja Resumen estadístico.");
		const summaryHeaders = XLSX.utils.sheet_to_json(workbook.Sheets["Resumen estadístico"], { header: 1, defval: "", blankrows: false })[0] ?? [];
		if (!["metric", "value"].every(key => summaryHeaders.includes(key))) throw new Error("La hoja Resumen estadístico no tiene las columnas esperadas.");
		if (!workbook.SheetNames.includes("Información del respaldo")) throw new Error("Falta la hoja Información del respaldo.");
		const infoRows = XLSX.utils.sheet_to_json(workbook.Sheets["Información del respaldo"], { defval: "", raw: false });
		if (Number(infoRows[0]?.schemaVersion) !== GlucoControlStore.VERSION) throw new Error("La versión del respaldo Excel no es compatible.");
		const result = { version: GlucoControlStore.VERSION };
		for (const [name, table, headers] of SHEETS) {
			const sheet = workbook.Sheets[name];
			const headerRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", blankrows: false });
			const actualHeaders = headerRows[0] ?? [];
			const missingHeaders = headers.filter(header => !actualHeaders.includes(header));
			if (missingHeaders.length) throw new Error(`Hoja ${name}: faltan columnas ${missingHeaders.join(", ")}.`);
			const rows = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
			for (const [index, row] of rows.entries()) {
				const missing = headers.filter(header => !Object.hasOwn(row, header));
				if (missing.length) throw new Error(`Hoja ${name}, fila ${index + 2}: faltan columnas ${missing.join(", ")}.`);
				for (const key of ["active"]) if (row[key] === "TRUE" || row[key] === "true") row[key] = true; else if (row[key] === "FALSE" || row[key] === "false") row[key] = false;
				for (const key of ["weight", "height", "min", "max", "systolicMin", "systolicMax", "diastolicMin", "diastolicMax", "pulseMin", "pulseMax", "value", "systolic", "diastolic", "pulse"]) if (row[key] !== "" && row[key] != null) row[key] = Number(row[key]);
				if (typeof row.goalSnapshot === "string" && row.goalSnapshot) row.goalSnapshot = JSON.parse(row.goalSnapshot);
			}
			result[table] = rows;
		}
		return result;
	}

	download(blob, filename) { const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); }
	escape(value) { return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]); }
}
