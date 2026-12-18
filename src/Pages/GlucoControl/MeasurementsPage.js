import GlucoPage from "./GlucoPage.js";
import StatisticsService from "../../Services/GlucoControl/StatisticsService.js";
import Table from "../../Components/Table.js";
import { escapeHtml, field, today, badge } from "../../GlucoControl/dom.js";

const TYPES = [["fasting", "Ayuno"], ["before_breakfast", "Antes del desayuno"], ["after_breakfast", "2 h después del desayuno"], ["before_lunch", "Antes de la comida"], ["after_lunch", "2 h después de la comida"], ["before_dinner", "Antes de la cena"], ["after_dinner", "2 h después de la cena"], ["bedtime", "Antes de dormir"], ["random", "Aleatoria"], ["custom", "Personalizada"]];

export default class MeasurementsPage extends GlucoPage {
	async mount() {
		const root = this.root();
		root.html(`${this.heading("REGISTRO", "Mediciones e historial", "Registra, compara y consulta las mediciones del paciente seleccionado.")}<div id="measurements-content"></div>`);
		const host = root.qs("#measurements-content"), patientId = this.app.selectedPatientId;
		if (!patientId) { host.innerHTML = `<div class="gc-empty"><h2>Selecciona un paciente</h2><a class="btn btn-primary" href="#/patients">Gestionar pacientes</a></div>`; return root.mount(); }
		host.innerHTML = `<div class="gc-content-grid gc-measurement-forms"><section class="gc-panel"><h2><i class="bi bi-droplet text-primary me-2"></i>Glucosa</h2><form id="gc-glucose-form" class="row g-3"></form></section><section class="gc-panel"><h2><i class="bi bi-heart-pulse text-danger me-2"></i>Presión arterial</h2><form id="gc-pressure-form" class="row g-3"></form></section></div><section class="gc-panel"><div class="gc-panel-heading"><div><h2>Historial de mediciones</h2><p>Busca, ordena y filtra por periodo o tipo.</p></div><div class="gc-history-filters"><input id="gc-date-from" class="form-control form-control-sm" type="date" aria-label="Fecha inicial"><input id="gc-date-to" class="form-control form-control-sm" type="date" aria-label="Fecha final"><select id="gc-type-filter" class="form-select form-select-sm"><option value="">Todos los tipos</option>${TYPES.map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}</select></div></div><ul class="nav nav-tabs mb-3" role="tablist"><li class="nav-item"><button class="nav-link active" data-bs-toggle="tab" data-bs-target="#gc-glucose-history" type="button">Glucosa</button></li><li class="nav-item"><button class="nav-link" data-bs-toggle="tab" data-bs-target="#gc-pressure-history" type="button">Presión arterial</button></li></ul><div class="tab-content"><div class="tab-pane fade show active" id="gc-glucose-history"><div id="gc-glucose-table-host" class="table-responsive"></div></div><div class="tab-pane fade" id="gc-pressure-history"><div id="gc-pressure-table-host" class="table-responsive"></div></div></div></section>`;
		const gf = host.querySelector("#gc-glucose-form");
		gf.append(field("Fecha", "date", "date", today(), { required: true }), field("Hora", "time", "time", new Date().toTimeString().slice(0, 5), { required: true }), field("Glucosa (mg/dL)", "value", "number", "", { min: 1, step: 1, required: true }), field("Tipo de medición", "type", "text", "fasting", { choices: TYPES }), this.goalSelect("goalId", "Meta asociada", this.store.all("glucoseGoals").filter(item => item.patientId === patientId && item.active !== false).map(item => [item.id, `${item.name} (${item.min}–${item.max})`])));
		gf.insertAdjacentHTML("beforeend", `<div class="col-12"><label class="form-label" for="g-notes">Observaciones</label><textarea class="form-control" name="notes" id="g-notes" rows="2"></textarea></div><div class="col-12 d-flex gap-2"><button class="btn btn-primary" type="submit" id="g-submit">Guardar glucosa</button><button class="btn btn-outline-secondary d-none" type="button" id="g-cancel">Cancelar</button></div>`);
		const pf = host.querySelector("#gc-pressure-form");
		pf.append(field("Fecha", "date", "date", today(), { required: true }), field("Hora", "time", "time", new Date().toTimeString().slice(0, 5), { required: true }), field("Sistólica (mmHg)", "systolic", "number", "", { min: 1, step: 1, required: true }), field("Diastólica (mmHg)", "diastolic", "number", "", { min: 1, step: 1, required: true }), field("Pulso (lpm)", "pulse", "number", "", { min: 1, step: 1, required: true }), this.goalSelect("goalId", "Meta asociada", this.store.all("bloodPressureGoals").filter(item => item.patientId === patientId && item.active !== false).map(item => [item.id, `${item.systolicMin}–${item.systolicMax}/${item.diastolicMin}–${item.diastolicMax}`])));
		pf.insertAdjacentHTML("beforeend", `<div class="col-12 col-md-6"><label class="form-label" for="bp-arm">Brazo</label><select class="form-select" name="arm" id="bp-arm"><option value="">No especificado</option><option>Izquierdo</option><option>Derecho</option></select></div><div class="col-12 col-md-6"><label class="form-label" for="bp-position">Posición</label><select class="form-select" name="position" id="bp-position"><option value="">No especificada</option><option>Sentado/a</option><option>De pie</option><option>Acostado/a</option></select></div><div class="col-12 col-md-6"><label class="form-label" for="bp-time-of-day">Momento del día</label><select class="form-select" name="timeOfDay" id="bp-time-of-day"><option value="">No especificado</option><option>Mañana</option><option>Tarde</option><option>Noche</option></select></div><div class="col-12 col-md-6"><label class="form-label" for="bp-conditions">Condiciones</label><input class="form-control" name="conditions" id="bp-conditions" placeholder="Ej. después de reposo"></div><div class="col-12"><label class="form-label" for="bp-notes">Observaciones</label><textarea class="form-control" name="notes" id="bp-notes" rows="2"></textarea></div><div class="col-12 d-flex gap-2"><button class="btn btn-primary" type="submit" id="bp-submit">Guardar presión</button><button class="btn btn-outline-secondary d-none" type="button" id="bp-cancel">Cancelar</button></div>`);
		const glucoseTable = this.createHistoryTable("gc-glucose-table", host.querySelector("#gc-glucose-table-host"), [
			{ titleKey: "Fecha y hora", data: null, render: (_, __, row) => `${escapeHtml(row.date)}<small class="d-block text-muted">${escapeHtml(row.time)}</small>` },
			{ titleKey: "Tipo", data: "type", render: value => escapeHtml(TYPES.find(item => item[0] === value)?.[1] ?? value) },
			{ titleKey: "Glucosa", data: "value", render: value => `${escapeHtml(value)} mg/dL` },
			{ titleKey: "Meta", data: null, render: (_, __, row) => row.goalSnapshot ? `${row.goalSnapshot.min}–${row.goalSnapshot.max}` : "—" },
			{ titleKey: "Resultado", data: null, render: (_, __, row) => { const result = StatisticsService.glucoseResult(row, this.store.all("glucoseGoals").filter(item => item.patientId === patientId)); return `<span class="badge text-bg-${result.status === "in-range" ? "success" : result.status === "none" ? "secondary" : result.status === "low" ? "warning" : "danger"}">${result.label}</span>`; } },
			{ titleKey: "Observaciones", data: "notes", render: value => escapeHtml(value || "—") },
			{ titleKey: "Acciones", data: null, orderable: false, render: (_, __, row) => this.rowActions(row.id, "glucose") }
		]);
		const pressureTable = this.createHistoryTable("gc-pressure-table", host.querySelector("#gc-pressure-table-host"), [
			{ titleKey: "Fecha y hora", data: null, render: (_, __, row) => `${escapeHtml(row.date)}<small class="d-block text-muted">${escapeHtml(row.time)}</small>` },
			{ titleKey: "Sistólica", data: "systolic", render: value => `${escapeHtml(value)} mmHg` }, { titleKey: "Diastólica", data: "diastolic", render: value => `${escapeHtml(value)} mmHg` },
			{ titleKey: "Pulso", data: "pulse", render: value => `${escapeHtml(value)} lpm` },
			{ titleKey: "Resultado", data: null, render: (_, __, row) => { const result = StatisticsService.bloodPressureResult(row, this.store.all("bloodPressureGoals").filter(item => item.patientId === patientId)); return `<span class="badge text-bg-${result.status === "in-range" ? "success" : result.status === "none" ? "secondary" : "danger"}">${result.label}</span>`; } },
			{ titleKey: "Observaciones", data: "notes", render: value => escapeHtml(value || "—") }, { titleKey: "Acciones", data: null, orderable: false, render: (_, __, row) => this.rowActions(row.id, "pressure") }
		]);
		this.register(glucoseTable); this.register(pressureTable);
		let editingG = null, editingP = null;
		const glucoseGoals = () => this.store.all("glucoseGoals").filter(item => item.patientId === patientId);
		const pressureGoals = () => this.store.all("bloodPressureGoals").filter(item => item.patientId === patientId);
		const draw = () => {
			const from = host.querySelector("#gc-date-from").value, to = host.querySelector("#gc-date-to").value, type = host.querySelector("#gc-type-filter").value;
			const matchesDate = row => (!from || row.date >= from) && (!to || row.date <= to);
			const glucose = this.store.all("glucose").filter(row => row.patientId === patientId && matchesDate(row) && (!type || row.type === type)).sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
			const pressure = this.store.all("bloodPressure").filter(row => row.patientId === patientId && matchesDate(row)).sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
			glucoseTable.setData(glucose); pressureTable.setData(pressure);
			this.bindRowActions(host, gf, pf, draw, value => editingG = value, value => editingP = value);
		};
		gf.addEventListener("submit", event => { event.preventDefault(); try { const data = Object.fromEntries(new FormData(gf)); data.value = Number(data.value); data.patientId = patientId; data.id = editingG; this.store.saveGlucose(data); if (data.value < 20 || data.value > 600) alert("El valor parece inusual. Se guardará como fue capturado; verifica que la unidad y la lectura sean correctas."); gf.reset(); gf.elements.date.value = today(); gf.elements.time.value = new Date().toTimeString().slice(0, 5); editingG = null; gf.querySelector("#g-submit").textContent = "Guardar glucosa"; gf.querySelector("#g-cancel").classList.add("d-none"); draw(); } catch (error) { alert(error.message); } });
		pf.addEventListener("submit", event => { event.preventDefault(); try { const data = Object.fromEntries(new FormData(pf)); ["systolic", "diastolic", "pulse"].forEach(key => data[key] = Number(data[key])); data.patientId = patientId; data.id = editingP; this.store.saveBloodPressure(data); if (data.systolic < 50 || data.systolic > 280 || data.diastolic < 30 || data.diastolic > 180 || data.pulse < 20 || data.pulse > 250) alert("Uno de los valores parece inusual. Se guardó la lectura; confirma que la captura sea correcta."); pf.reset(); pf.elements.date.value = today(); pf.elements.time.value = new Date().toTimeString().slice(0, 5); editingP = null; pf.querySelector("#bp-submit").textContent = "Guardar presión"; pf.querySelector("#bp-cancel").classList.add("d-none"); draw(); } catch (error) { alert(error.message); } });
		for (const filter of ["#gc-date-from", "#gc-date-to", "#gc-type-filter"]) host.querySelector(filter).addEventListener("change", draw);
		gf.querySelector("#g-cancel").addEventListener("click", () => { gf.reset(); editingG = null; gf.querySelector("#g-submit").textContent = "Guardar glucosa"; gf.querySelector("#g-cancel").classList.add("d-none"); });
		pf.querySelector("#bp-cancel").addEventListener("click", () => { pf.reset(); editingP = null; pf.querySelector("#bp-submit").textContent = "Guardar presión"; pf.querySelector("#bp-cancel").classList.add("d-none"); });
		draw(); return root.mount();
	}

	goalSelect(name, label, options) {
		const wrap = document.createElement("div"); wrap.className = "col-12 col-md-6";
		wrap.innerHTML = `<label class="form-label">${escapeHtml(label)}</label><select class="form-select" name="${name}"><option value="">Sin meta asociada</option>${options.map(([id, text]) => `<option value="${escapeHtml(id)}">${escapeHtml(text)}</option>`).join("")}</select>`;
		return wrap;
	}
	createHistoryTable(id, holder, columns) {
		const table = new Table(this.context.container, id);
		holder.append(table.mount());
		table.initDataTable({ data: [], columns, ordering: true, scrollY: null, scrollCollapse: false, responsive: true, pageLength: 10, lengthMenu: [10, 25, 50, 100], export: true });
		return table;
	}
	rowActions(id, type) { return `<div class="gc-row-actions"><button type="button" class="btn btn-sm btn-outline-primary" data-edit-${type}="${escapeHtml(id)}" aria-label="Editar"><i class="bi bi-pencil"></i></button><button type="button" class="btn btn-sm btn-outline-danger" data-delete-${type}="${escapeHtml(id)}" aria-label="Eliminar"><i class="bi bi-trash"></i></button></div>`; }
	bindRowActions(host, gf, pf, draw, setG, setP) {
		if (host.dataset.rowActionsBound) return;
		host.dataset.rowActionsBound = "true";
		host.addEventListener("click", event => {
			const button = event.target.closest("button[data-edit-glucose], button[data-edit-pressure], button[data-delete-glucose], button[data-delete-pressure]");
			if (!button) return;
			if (button.hasAttribute("data-edit-glucose")) {
				const row = this.store.find("glucose", button.dataset.editGlucose); if (!row) return; setG(row.id);
				for (const [key, value] of Object.entries(row)) if (gf.elements.namedItem(key)) gf.elements.namedItem(key).value = value ?? "";
				gf.querySelector("#g-submit").textContent = "Guardar cambios"; gf.querySelector("#g-cancel").classList.remove("d-none"); gf.scrollIntoView({ behavior: "smooth" });
			} else if (button.hasAttribute("data-edit-pressure")) {
				const row = this.store.find("bloodPressure", button.dataset.editPressure); if (!row) return; setP(row.id);
				for (const [key, value] of Object.entries(row)) if (pf.elements.namedItem(key)) pf.elements.namedItem(key).value = value ?? "";
				pf.querySelector("#bp-submit").textContent = "Guardar cambios"; pf.querySelector("#bp-cancel").classList.remove("d-none"); pf.scrollIntoView({ behavior: "smooth" });
			} else if (button.hasAttribute("data-delete-glucose")) {
				if (confirm("¿Eliminar esta medición de glucosa?")) { this.store.remove("glucose", button.dataset.deleteGlucose); draw(); }
			} else if (button.hasAttribute("data-delete-pressure") && confirm("¿Eliminar esta medición de presión?")) {
				this.store.remove("bloodPressure", button.dataset.deletePressure); draw();
			}
		});
	}
}
