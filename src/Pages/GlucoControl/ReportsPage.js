import GlucoPage from "./GlucoPage.js";
import StatisticsService from "../../Services/GlucoControl/StatisticsService.js";
import { escapeHtml } from "../../GlucoControl/dom.js";

export default class ReportsPage extends GlucoPage {
	async mount() {
		const root = this.root();
		root.html(`${this.heading("ANÁLISIS", "Reportes y estadísticas", "Estadística descriptiva de las mediciones guardadas; no realiza interpretación clínica.")}<section class="gc-panel mb-3"><div class="gc-history-filters"><label class="form-label mb-0">Desde <input class="form-control form-control-sm" id="report-from" type="date"></label><label class="form-label mb-0">Hasta <input class="form-control form-control-sm" id="report-to" type="date"></label><button class="btn btn-sm btn-outline-primary" id="report-apply">Actualizar</button></div></section><div id="report-body"></div>`);
		const draw = () => {
			const patient = this.app.activePatient(), from = root.qs("#report-from").value, to = root.qs("#report-to").value;
			const body = root.qs("#report-body");
			if (!patient) { body.innerHTML = `<div class="gc-empty"><h2>Selecciona un paciente</h2></div>`; return; }
			const filter = row => row.patientId === patient.id && (!from || row.date >= from) && (!to || row.date <= to);
			const glucose = this.store.all("glucose").filter(filter), pressure = this.store.all("bloodPressure").filter(filter);
			const goals = this.store.all("glucoseGoals").filter(item => item.patientId === patient.id), pressureGoals = this.store.all("bloodPressureGoals").filter(item => item.patientId === patient.id);
			const glucoseStats = StatisticsService.summarize(glucose.map(row => row.value));
			const pressureS = StatisticsService.summarize(pressure.map(row => row.systolic)), pressureD = StatisticsService.summarize(pressure.map(row => row.diastolic)), pulse = StatisticsService.summarize(pressure.map(row => row.pulse));
			const compliance = StatisticsService.compliance(glucose.map(row => StatisticsService.glucoseResult(row, goals)));
			const bpCompliance = StatisticsService.compliance(pressure.map(row => StatisticsService.bloodPressureResult(row, pressureGoals)));
			const rows = (title, stats, unit) => `<article class="gc-report-stat"><h3>${title}</h3><div class="gc-stat-grid">${[["Cantidad", stats.count], ["Promedio", stats.average?.toFixed(1)], ["Mediana", stats.median?.toFixed(1)], ["Mínimo", stats.min], ["Máximo", stats.max], ["Desv. estándar", stats.stdDev?.toFixed(1)]].map(([label, value]) => `<div><small>${label}</small><strong>${value ?? "—"}${value != null && label !== "Cantidad" ? ` ${unit}` : ""}</strong></div>`).join("")}</div></article>`;
			body.innerHTML = `<div class="gc-panel-heading mb-3"><div><h2>${escapeHtml(patient.firstName)} ${escapeHtml(patient.lastName ?? "")}</h2><p>Los registros sin meta se contabilizan por separado y se excluyen del porcentaje de cumplimiento.</p></div></div><div class="gc-content-grid"><section class="gc-panel">${rows("Glucosa", glucoseStats, "mg/dL")}<div class="gc-report-compliance">Cumplimiento con meta: <strong>${compliance.percent == null ? "Sin datos suficientes" : `${compliance.percent}%`}</strong><span>${compliance.compliant} en meta · ${compliance.total - compliance.compliant - compliance.withoutGoal} fuera · ${compliance.withoutGoal} sin meta</span></div></section><section class="gc-panel">${rows("Presión sistólica", pressureS, "mmHg")}${rows("Presión diastólica", pressureD, "mmHg")}${rows("Pulso", pulse, "lpm")}<div class="gc-report-compliance">Registros de presión en meta: <strong>${bpCompliance.percent == null ? "Sin datos suficientes" : `${bpCompliance.percent}%`}</strong><span>${bpCompliance.compliant} en meta · ${bpCompliance.total - bpCompliance.compliant - bpCompliance.withoutGoal} fuera · ${bpCompliance.withoutGoal} sin meta</span></div></section></div><section class="gc-panel mt-3"><h2>Promedio de glucosa por tipo</h2><div class="table-responsive"><table class="table gc-table"><thead><tr><th>Tipo</th><th>Mediciones</th><th>Promedio</th><th>Rango configurado</th></tr></thead><tbody>${[...new Set(glucose.map(row => row.type))].map(type => { const subset = glucose.filter(row => row.type === type), average = StatisticsService.mean(subset.map(row => row.value)), goal = goals.find(row => row.type === type); return `<tr><td>${escapeHtml(type)}</td><td>${subset.length}</td><td>${average?.toFixed(1) ?? "—"} mg/dL</td><td>${goal ? `${goal.min}–${goal.max}` : "Sin meta"}</td></tr>`; }).join("") || `<tr><td colspan="4" class="text-muted">No hay mediciones para el periodo.</td></tr>`}</tbody></table></div></section><div class="gc-notice mt-3"><i class="bi bi-info-circle"></i><span>Estos cálculos describen los datos guardados. Las variaciones ascendentes o descendentes no se interpretan como una mejora clínica.</span></div>`;
			const periodSection = document.createElement("section");
			periodSection.className = "gc-content-grid mt-3";
			const makePeriodBlock = (period, title) => {
				const grouped = StatisticsService.groupByPeriod(glucose, period, "value").slice(-12);
				const section = document.createElement("article");
				section.className = "gc-panel";
				section.innerHTML = "<h2>" + title + "</h2><div class=\"table-responsive\"><table class=\"table gc-table\"><thead><tr><th>Periodo</th><th>Total</th><th>Promedio</th><th>Min</th><th>Max</th></tr></thead><tbody>" + (grouped.map(item => "<tr><td>" + item.periodStart + "</td><td>" + item.count + "</td><td>" + (item.average?.toFixed(1) ?? "—") + "</td><td>" + (item.min ?? "—") + "</td><td>" + (item.max ?? "—") + "</td></tr>").join("") || "<tr><td colspan=\"5\" class=\"text-muted\">Sin datos suficientes.</td></tr>") + "</tbody></table></div>";
				return section;
			};
			periodSection.append(makePeriodBlock("day", "Promedios diarios"), makePeriodBlock("week", "Promedios semanales"), makePeriodBlock("month", "Promedios mensuales"));
			body.append(periodSection);
		};
		root.qs("#report-apply").addEventListener("click", draw); this.eventsUnsub = this.context.container.get("events")?.on("patient.changed", draw); draw(); return root.mount();
	}
	async destroy() { this.eventsUnsub?.(); await super.destroy(); }
}
