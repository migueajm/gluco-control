import GlucoPage from "./GlucoPage.js";
import StatisticsService from "../../Services/GlucoControl/StatisticsService.js";
import { escapeHtml, badge } from "../../GlucoControl/dom.js";
import Table from "../../Components/Table.js";

const MEASUREMENT_TYPES = ["fasting", "before_breakfast", "after_breakfast", "before_lunch", "after_lunch", "before_dinner", "after_dinner", "bedtime", "random", "custom"];

export default class DashboardPage extends GlucoPage {
	async mount() {
		const root = this.root();
		const patient = this.app.activePatient();
		if (!patient) {
			root.html(`${this.heading("RESUMEN", "Bienvenido a GlucoControl", "Registra un paciente para comenzar el seguimiento.")}<div class="gc-empty"><i class="bi bi-person-plus"></i><h2>Sin pacientes registrados</h2><p>Agrega a la persona que quieres monitorear. Los datos se guardan localmente en este dispositivo.</p><a class="btn btn-primary" href="#/patients">Ir a pacientes</a></div>`);
			return root.mount();
		}
		const filters = this.app.dashboardFilters ?? {};
		filters.range ??= this.store.getPreference("dashboardRange", "30");
		filters.type ??= ""; filters.from ??= ""; filters.to ??= "";
		this.app.dashboardFilters = filters;
		const now = new Date();
		const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
		let startKey = null;
		if (filters.range === "today") startKey = dateKey(now);
		else if (filters.range === "month") startKey = dateKey(new Date(now.getFullYear(), now.getMonth(), 1));
		else if (filters.range === "custom") startKey = filters.from || null;
		else if (filters.range !== "all") { const cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - Number(filters.range || 30)); startKey = dateKey(cutoff); }
		const withinDate = row => (!startKey || row.date >= startKey) && (filters.range !== "custom" || !filters.to || row.date <= filters.to);
		const glucose = this.store.all("glucose").filter(row => row.patientId === patient.id && withinDate(row) && (!filters.type || row.type === filters.type)).sort(this.sortRecent);
		const pressure = this.store.all("bloodPressure").filter(row => row.patientId === patient.id && withinDate(row)).sort(this.sortRecent);
		const glucoseGoals = this.store.all("glucoseGoals").filter(row => row.patientId === patient.id);
		const pressureGoals = this.store.all("bloodPressureGoals").filter(row => row.patientId === patient.id);
		const glucoseResults = glucose.map(row => StatisticsService.glucoseResult(row, glucoseGoals));
		const pressureResults = pressure.map(row => StatisticsService.bloodPressureResult(row, pressureGoals));
		const gStats = StatisticsService.summarize(glucose.map(row => row.value));
		const pStats = StatisticsService.summarize(pressure.map(row => row.systolic));
		const dStats = StatisticsService.summarize(pressure.map(row => row.diastolic));
		const pulseStats = StatisticsService.summarize(pressure.map(row => row.pulse));
		const fastingAverage = StatisticsService.mean(glucose.filter(row => row.type === "fasting").map(row => row.value));
		const postMealAverage = StatisticsService.mean(glucose.filter(row => row.type.startsWith("after_")).map(row => row.value));
		const gCompliance = StatisticsService.compliance(glucoseResults);
		const pCompliance = StatisticsService.compliance(pressureResults);
		const lastG = glucose[0], lastP = pressure[0];
		const patientSummary = this.store.all("patients").map(person => {
			const gs = this.store.all("glucose").filter(row => row.patientId === person.id).sort(this.sortRecent);
			const ps = this.store.all("bloodPressure").filter(row => row.patientId === person.id).sort(this.sortRecent);
			const gg = this.store.all("glucoseGoals").filter(row => row.patientId === person.id), pg = this.store.all("bloodPressureGoals").filter(row => row.patientId === person.id);
			const results = [...gs.map(row => StatisticsService.glucoseResult(row, gg)), ...ps.map(row => StatisticsService.bloodPressureResult(row, pg))];
			const percent = StatisticsService.compliance(results).percent;
			return { person, glucose: gs[0], pressure: ps[0], percent, activity: [gs[0]?.date, ps[0]?.date].filter(Boolean).sort().at(-1) ?? null, out: results.filter(item => ["low", "high", "out"].includes(item.status)).length };
		});
		const alertItems = [];
		if (!glucoseGoals.length && !pressureGoals.length) alertItems.push("Este paciente aún no tiene metas configuradas.");
		if (glucoseResults.some(item => ["low", "high"].includes(item.status)) || pressureResults.some(item => item.status === "out")) alertItems.push("Hay mediciones fuera de los rangos configurados.");
		if (!lastG && !lastP) alertItems.push("Este paciente todavía no tiene mediciones.");
		const lastActivity = [lastG?.date, lastP?.date].filter(Boolean).sort().at(-1);
		if (lastActivity && Date.now() - new Date(`${lastActivity}T00:00:00`).getTime() > 30 * 86400000) alertItems.push("La última medición tiene más de 30 días.");
		const kpi = (icon, label, value, unit, detail) => `<article class="gc-kpi"><span class="gc-kpi-icon"><i class="bi ${icon}"></i></span><div><span>${label}</span><strong>${value ?? "—"}<small>${unit}</small></strong><small class="text-muted">${detail}</small></div></article>`;
		root.html(`${this.heading("PANEL DE SEGUIMIENTO", escapeHtml([patient.firstName, patient.lastName].filter(Boolean).join(" ")), `Resumen individual${patient.birthDate ? ` · ${patient.age ?? "—"} años` : ""}. Última actividad: ${escapeHtml([lastG?.date, lastP?.date].filter(Boolean).sort().at(-1) ?? "Sin mediciones")}.`)}
		<div class="gc-actions"><a class="btn btn-primary" href="#/measurements"><i class="bi bi-plus-lg me-1"></i>Registrar medición</a><a class="btn btn-outline-primary" href="#/goals">Configurar metas</a><select class="form-select" id="gc-range" aria-label="Rango de fechas" style="width:auto"><option value="today">Hoy</option><option value="7">7 días</option><option value="15">15 días</option><option value="30">30 días</option><option value="90">90 días</option><option value="month">Mes actual</option><option value="all">Todo el historial</option><option value="custom">Rango personalizado</option></select><select class="form-select" id="gc-dash-type" aria-label="Tipo de medición" style="width:auto"><option value="">Todos los tipos</option>${MEASUREMENT_TYPES.map(type => `<option value="${type}">${escapeHtml(type.replaceAll("_", " "))}</option>`).join("")}</select><input class="form-control ${filters.range === "custom" ? "" : "d-none"}" type="date" id="gc-from" aria-label="Desde" value="${escapeHtml(filters.from)}"><input class="form-control ${filters.range === "custom" ? "" : "d-none"}" type="date" id="gc-to" aria-label="Hasta" value="${escapeHtml(filters.to)}"><button class="btn btn-outline-secondary" data-refresh><i class="bi bi-arrow-clockwise me-1"></i>Actualizar</button></div>
		<div class="gc-kpi-grid">${kpi("bi-droplet-half", "Última glucosa", lastG?.value, "mg/dL", lastG ? `${lastG.date} · ${lastG.time}` : "Sin registros")}${kpi("bi-graph-up", "Promedio de glucosa", gStats.average?.toFixed(1), "mg/dL", `${gStats.count} mediciones`)}${kpi("bi-sunrise", "Promedio en ayuno", fastingAverage?.toFixed(1), "mg/dL", "Tipo ayuno")}${kpi("bi-cup-hot", "Promedio posprandial", postMealAverage?.toFixed(1), "mg/dL", "Después de alimentos")}${kpi("bi-arrow-down", "Mínimo / máximo glucosa", gStats.count ? `${gStats.min} / ${gStats.max}` : null, "mg/dL", `${gStats.count} mediciones`)}${kpi("bi-check2-circle", "Glucosa en meta", gCompliance.percent == null ? "—" : `${gCompliance.percent}%`, "", `${gCompliance.compliant} en meta · ${gCompliance.withoutGoal} sin meta`)}${kpi("bi-exclamation-triangle", "Bajas / altas", `${glucoseResults.filter(item => item.status === "low").length} / ${glucoseResults.filter(item => item.status === "high").length}`, "", "Fuera de rangos configurados")}${kpi("bi-heart-pulse", "Última presión", lastP ? `${lastP.systolic}/${lastP.diastolic}` : null, "mmHg", lastP ? `${lastP.date} · pulso ${lastP.pulse}` : "Sin registros")}${kpi("bi-activity", "Promedio sistólico", pStats.average?.toFixed(1), "mmHg", `${pStats.count} mediciones`)}${kpi("bi-activity", "Promedio diastólico", dStats.average?.toFixed(1), "mmHg", `${dStats.count} mediciones`)}${kpi("bi-heart", "Promedio de pulso", pulseStats.average?.toFixed(1), "lpm", `${pulseStats.count} mediciones`)}${kpi("bi-check2-circle", "Presión en meta", pCompliance.percent == null ? "—" : `${pCompliance.percent}%`, "", `${pCompliance.compliant} en meta · ${pCompliance.withoutGoal} sin meta`)}</div>
		<div class="gc-content-grid"><article class="gc-panel"><div class="gc-panel-heading"><div><h2>Evolución de glucosa</h2><p>Mediciones registradas para este paciente</p></div><span class="gc-unit">mg/dL</span></div>${glucose.length ? `<div class="gc-chart-wrap"><canvas id="gc-glucose-chart" aria-label="Gráfica de glucosa"></canvas></div>` : `<div class="gc-panel-empty">Aún no hay mediciones de glucosa.</div>`}</article><article class="gc-panel"><div class="gc-panel-heading"><div><h2>Evolución de presión arterial</h2><p>Sistólica y diastólica · mmHg</p></div></div>${pressure.length ? `<div class="gc-chart-wrap"><canvas id="gc-pressure-chart" aria-label="Gráfica de presión arterial"></canvas></div>` : `<div class="gc-panel-empty">Aún no hay mediciones de presión.</div>`}</article><article class="gc-panel"><div class="gc-panel-heading"><div><h2>Evolución del pulso</h2><p>Frecuencia cardíaca · lpm</p></div></div>${pressure.length ? `<div class="gc-chart-wrap"><canvas id="gc-pulse-chart" aria-label="Gráfica del pulso"></canvas></div>` : `<div class="gc-panel-empty">Aún no hay mediciones de pulso.</div>`}</article><article class="gc-panel"><div class="gc-panel-heading"><div><h2>Cumplimiento de metas</h2><p>Las mediciones sin meta se muestran aparte.</p></div></div><div class="gc-content-grid gc-donut-grid"><div><strong class="small">Glucosa</strong><div class="gc-donut-wrap"><canvas id="gc-glucose-donut" aria-label="Cumplimiento de metas de glucosa"></canvas></div><small class="text-muted">Sin meta: ${gCompliance.withoutGoal}</small></div><div><strong class="small">Presión</strong><div class="gc-donut-wrap"><canvas id="gc-pressure-donut" aria-label="Cumplimiento de metas de presión"></canvas></div><small class="text-muted">Sin meta: ${pCompliance.withoutGoal}</small></div></div></article><article class="gc-panel"><div class="gc-panel-heading"><div><h2>Actividad reciente</h2><p>Glucosa y presión arterial</p></div></div><div class="gc-recent-list">${glucose.slice(0, 4).map((row, index) => `<div class="gc-recent-row"><span class="gc-recent-symbol gc-glucose-symbol"><i class="bi bi-droplet"></i></span><span><strong>Glucosa · ${escapeHtml(row.value)} mg/dL</strong><small>${escapeHtml(row.date)} · ${escapeHtml(row.type)}</small></span>${badge(glucoseResults[index].status, glucoseResults[index].label)}</div>`).join("")}${pressure.slice(0, 4).map((row, index) => `<div class="gc-recent-row"><span class="gc-recent-symbol gc-pressure-symbol"><i class="bi bi-heart-pulse"></i></span><span><strong>${row.systolic}/${row.diastolic} mmHg · ${row.pulse} lpm</strong><small>${escapeHtml(row.date)} · ${escapeHtml(row.time)}</small></span>${badge(pressureResults[index].status, pressureResults[index].label)}</div>`).join("")}${!glucose.length && !pressure.length ? `<div class="gc-panel-empty">Las nuevas mediciones aparecerán aquí.</div>` : ""}</div></article></div>
		<section class="gc-panel mt-3"><div class="gc-panel-heading"><div><h2>Resumen de pacientes</h2><p>Cada fila resume únicamente los datos del paciente mostrado.</p></div></div><div class="table-responsive"><table class="table gc-table"><thead><tr><th>Paciente</th><th>Última glucosa</th><th>Última presión</th><th>Pulso</th><th>Actividad</th><th>Cumplimiento</th><th>Fuera de meta</th></tr></thead><tbody>${patientSummary.map(item => `<tr><td><button class="btn btn-link p-0 text-start" data-open-patient="${escapeHtml(item.person.id)}">${escapeHtml([item.person.firstName, item.person.lastName].filter(Boolean).join(" "))}</button></td><td>${item.glucose ? `${item.glucose.value} mg/dL · ${item.glucose.date}` : "—"}</td><td>${item.pressure ? `${item.pressure.systolic}/${item.pressure.diastolic} · ${item.pressure.date}` : "—"}</td><td>${item.pressure ? `${item.pressure.pulse} lpm` : "—"}</td><td>${escapeHtml(item.activity ?? "Sin actividad")}</td><td>${item.percent == null ? "Sin datos" : `${item.percent}%`}</td><td>${item.out}</td></tr>`).join("")}</tbody></table></div></section><section class="gc-panel mt-3"><h2>Alertas informativas</h2>${alertItems.length ? `<ul class="gc-alert-list">${alertItems.map(item => `<li><i class="bi bi-exclamation-circle"></i>${escapeHtml(item)}</li>`).join("")}</ul>` : `<p class="text-muted mb-0">No hay avisos configurativos para el periodo seleccionado.</p>`}</section><div class="gc-notice mt-3"><i class="bi bi-info-circle"></i><span>Las metas y comparaciones son configuradas por el usuario. Las tendencias describen los datos y no representan diagnósticos ni recomendaciones médicas.</span></div>`);
		root.mount().querySelectorAll("[data-open-patient]").forEach(button => button.addEventListener("click", () => { this.app.controller.selectPatient(button.dataset.openPatient); this.app.navigate("dashboard"); }));
		const recentTables = document.createElement("section");
		recentTables.className = "gc-content-grid mt-3";
		recentTables.innerHTML = `<article class="gc-panel"><div class="gc-panel-heading"><div><h2>Últimas mediciones de glucosa</h2><p>Registros del periodo filtrado</p></div></div><div id="gc-latest-glucose"></div></article><article class="gc-panel"><div class="gc-panel-heading"><div><h2>Últimas mediciones de presión</h2><p>Registros del periodo filtrado</p></div></div><div id="gc-latest-pressure"></div></article>`;
		root.element.append(recentTables);
		const recentGTable = this.createTable("gc-latest-glucose-table", recentTables.querySelector("#gc-latest-glucose"), [
			{ titleKey: "Fecha", data: "date" }, { titleKey: "Hora", data: "time" }, { titleKey: "Tipo", data: "type", render: value => escapeHtml(value) },
			{ titleKey: "Glucosa", data: "value", render: value => `${escapeHtml(value)} mg/dL` }, { titleKey: "Meta", data: null, render: (_, __, row) => row.goalSnapshot ? `${row.goalSnapshot.min}–${row.goalSnapshot.max} mg/dL` : "—" },
			{ titleKey: "Resultado", data: null, render: (_, __, row) => { const result = StatisticsService.glucoseResult(row, glucoseGoals); return `<span class="badge text-bg-${result.status === "in-range" ? "success" : result.status === "none" ? "secondary" : result.status === "low" ? "warning" : "danger"}">${result.label}</span>`; } },
			{ titleKey: "Observaciones", data: "notes", render: value => escapeHtml(value || "—") }, { titleKey: "Acciones", data: null, orderable: false, render: () => `<a class="btn btn-sm btn-outline-primary" href="#/measurements">Ver historial</a>` }
		]);
		const recentPTable = this.createTable("gc-latest-pressure-table", recentTables.querySelector("#gc-latest-pressure"), [
			{ titleKey: "Fecha", data: "date" }, { titleKey: "Hora", data: "time" }, { titleKey: "Sistólica", data: "systolic", render: value => `${value} mmHg` }, { titleKey: "Diastólica", data: "diastolic", render: value => `${value} mmHg` },
			{ titleKey: "Pulso", data: "pulse", render: value => `${value} lpm` }, { titleKey: "Resultado", data: null, render: (_, __, row) => { const result = StatisticsService.bloodPressureResult(row, pressureGoals); return `<span class="badge text-bg-${result.status === "in-range" ? "success" : result.status === "none" ? "secondary" : "danger"}">${result.label}</span>`; } },
			{ titleKey: "Observaciones", data: "notes", render: value => escapeHtml(value || "—") }, { titleKey: "Acciones", data: null, orderable: false, render: () => `<a class="btn btn-sm btn-outline-primary" href="#/measurements">Ver historial</a>` }
		]);
		recentGTable.setData(glucose.slice(0, 5)); recentPTable.setData(pressure.slice(0, 5));
		this.register(recentGTable); this.register(recentPTable);
		root.qs("[data-refresh]").addEventListener("click", () => this.refresh());
		root.qs("#gc-range").value = filters.range;
		root.qs("#gc-dash-type").value = filters.type;
		for (const control of [root.qs("#gc-range"), root.qs("#gc-dash-type"), root.qs("#gc-from"), root.qs("#gc-to")]) control.addEventListener("change", () => {
			filters.range = root.qs("#gc-range").value; filters.type = root.qs("#gc-dash-type").value;
			filters.from = root.qs("#gc-from").value; filters.to = root.qs("#gc-to").value;
			this.app.dashboardFilters = filters; this.store.setPreference("dashboardRange", filters.range); this.app.navigate("dashboard");
		});
		this.charts = [];
		if (globalThis.Chart) {
		if (glucose.length) {
			const chartRows = glucose.slice(0, 30).reverse(), goal = glucoseGoals.find(item => item.type === filters.type && item.active !== false);
			const datasets = [{ label: "Glucosa", data: chartRows.map(row => row.value), borderColor: "#1687c3", backgroundColor: "rgba(31,155,222,.12)", fill: true, tension: .28, pointRadius: 3 }];
			const goalRows = chartRows.map(row => row.goalSnapshot ?? (row.type === filters.type || !filters.type ? glucoseGoals.find(item => item.type === row.type && item.active !== false) : goal) ?? null);
			if (goalRows.some(Boolean)) datasets.push({ label: "Mínimo de meta", data: goalRows.map(item => item?.min ?? null), borderColor: "#16a34a", borderDash: [5, 5], pointRadius: 0, fill: false }, { label: "Máximo de meta", data: goalRows.map(item => item?.max ?? null), borderColor: "#16a34a", borderDash: [5, 5], pointRadius: 0, fill: false });
			this.charts.push(new Chart(root.qs("#gc-glucose-chart"), { type: "line", data: { labels: chartRows.map(row => `${row.date} ${row.time}`), datasets }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: goalRows.some(Boolean) } }, scales: { y: { title: { display: true, text: "mg/dL" } } } } }));
		}
		if (pressure.length) {
			const chartRows = pressure.slice(0, 30).reverse(), goal = pressureGoals.find(item => item.active !== false);
			const datasets = [
				{ label: "Sistólica", data: chartRows.map(row => row.systolic), borderColor: "#dc2626", tension: .25, pointRadius: 3 },
				{ label: "Diastólica", data: chartRows.map(row => row.diastolic), borderColor: "#1687c3", tension: .25, pointRadius: 3 }
			];
			const goalRows = chartRows.map(row => row.goalSnapshot ?? goal);
			if (goal) datasets.push({ label: "Sistólica mínima", data: goalRows.map(item => item?.systolicMin ?? null), borderColor: "rgba(220,38,38,.35)", borderDash: [4, 4], pointRadius: 0 }, { label: "Sistólica máxima", data: goalRows.map(item => item?.systolicMax ?? null), borderColor: "rgba(220,38,38,.55)", borderDash: [4, 4], pointRadius: 0 }, { label: "Diastólica mínima", data: goalRows.map(item => item?.diastolicMin ?? null), borderColor: "rgba(22,135,195,.35)", borderDash: [4, 4], pointRadius: 0 }, { label: "Diastólica máxima", data: goalRows.map(item => item?.diastolicMax ?? null), borderColor: "rgba(22,135,195,.55)", borderDash: [4, 4], pointRadius: 0 });
			this.charts.push(new Chart(root.qs("#gc-pressure-chart"), { type: "line", data: { labels: chartRows.map(row => `${row.date} ${row.time}`), datasets }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true } } } }));
			const pulseGoal = goalRows.find(Boolean);
			const pulseDatasets = [{ label: "Pulso", data: chartRows.map(row => row.pulse), borderColor: "#7c3aed", tension: .25, pointRadius: 3 }];
			if (pulseGoal) pulseDatasets.push({ label: "Pulso mínimo", data: goalRows.map(item => item?.pulseMin ?? null), borderColor: "rgba(124,58,237,.35)", borderDash: [4, 4], pointRadius: 0 }, { label: "Pulso máximo", data: goalRows.map(item => item?.pulseMax ?? null), borderColor: "rgba(124,58,237,.55)", borderDash: [4, 4], pointRadius: 0 });
			this.charts.push(new Chart(root.qs("#gc-pulse-chart"), { type: "line", data: { labels: chartRows.map(row => `${row.date} ${row.time}`), datasets: pulseDatasets }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: Boolean(pulseGoal) } }, scales: { y: { title: { display: true, text: "lpm" } } } } }));
		}
		for (const [selector, results] of [["#gc-glucose-donut", glucoseResults], ["#gc-pressure-donut", pressureResults]]) {
			const counts = ["in-range", "low", "high", "out", "none"].map(status => results.filter(result => result.status === status).length);
			this.charts.push(new Chart(root.qs(selector), { type: "doughnut", data: { labels: ["En meta", "Bajo", "Alto", "Fuera de meta", "Sin meta"], datasets: [{ data: counts, backgroundColor: ["#16a34a", "#f59e0b", "#dc2626", "#ef4444", "#9ca3af"], borderWidth: 0 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { position: "bottom", labels: { boxWidth: 9, font: { size: 10 } } } } } }));
		}
		}
		return root.mount();
	}
	sortRecent(a, b) { return `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`); }
	createTable(id, holder, columns) {
		const table = new Table(this.context.container, id);
		holder.append(table.mount());
		table.initDataTable({ data: [], columns, ordering: true, scrollY: null, scrollCollapse: false, responsive: true, searching: false, paging: false, info: false });
		return table;
	}
	async destroy() { this.charts?.forEach(chart => chart.destroy()); await super.destroy(); }
}
