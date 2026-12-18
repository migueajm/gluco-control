import Component from "../Core/Component.js";
import AppPage from "../Core/AppPage.js";
import EventDispatcher from "../Core/Routing/EventDispatcher.js";
import GlucoControlStore from "../Services/GlucoControl/GlucoControlStore.js";
import DashboardPage from "../Pages/GlucoControl/DashboardPage.js";
import PatientsPage from "../Pages/GlucoControl/PatientsPage.js";
import GoalsPage from "../Pages/GlucoControl/GoalsPage.js";
import MeasurementsPage from "../Pages/GlucoControl/MeasurementsPage.js";
import ReportsPage from "../Pages/GlucoControl/ReportsPage.js";
import DataPage from "../Pages/GlucoControl/DataPage.js";
import GlucoControlService from "../Services/GlucoControl/GlucoControlService.js";
import GlucoControlController from "../Controllers/GlucoControl/GlucoControlController.js";
import SettingsPage from "../Pages/GlucoControl/SettingsPage.js";

export default class GlucoControlApplication {
	static pages = {
		dashboard: ["Resumen", "bi-speedometer2", DashboardPage],
		patients: ["Pacientes", "bi-people", PatientsPage],
		goals: ["Metas", "bi-bullseye", GoalsPage],
		measurements: ["Mediciones e historial", "bi-activity", MeasurementsPage],
		reports: ["Reportes", "bi-bar-chart", ReportsPage],
		data: ["Importar y exportar", "bi-file-earmark-spreadsheet", DataPage],
		settings: ["Configuración", "bi-gear", SettingsPage]
	};

	constructor(root) {
		this.root = root;
		this.events = new EventDispatcher();
		this.repository = new GlucoControlStore();
		this.service = new GlucoControlService(this.repository);
		this.controller = new GlucoControlController(this);
		this.selectedPatientId = this.service.getPreference("selectedPatientId", "") || "";
		this.currentPage = null;
		this.container = { get: name => {
			if (name === "events") return this.events;
			if (name === "controller.translator") return { get: key => ({ actions: "Acciones", search: "Buscar", emptyTable: "Aún no hay información", info: "Mostrando _START_ a _END_ de _TOTAL_ registros", infoEmpty: "No hay registros", infoFiltered: "(filtrados de _MAX_ en total)", loadingRecords: "Cargando…", lengthMenu: "Mostrar _MENU_ registros", processing: "Procesando…", zeroRecords: "No hay resultados", dtEntries: "registros", dtEntry: "registro", dtAll: "Todos", dtOrderable: "Ordenar", dtOrderableReverse: "Orden descendente", dtOrderableRemove: "Quitar orden", first: "Primero", last: "Último", next: "Siguiente", previous: "Anterior", dtPageNumber: "Página %d" })[key] ?? key };
			return null;
		} };
		this.context = { container: this.container, resolve: name => name === "store" || name === "service" ? this.service : name === "app" ? this : name === "controller" ? this.controller : null };
		this.onHashChange = () => this.navigate(this.routeFromHash()).catch(error => this.showError(error));
	}

	start() {
		this.renderShell();
		window.addEventListener("hashchange", this.onHashChange);
		return this.navigate(this.routeFromHash());
	}

	routeFromHash() {
		const key = window.location.hash.replace(/^#\/?/, "").split("/")[0];
		return GlucoControlApplication.pages[key] ? key : "dashboard";
	}

	renderShell() {
		const app = document.createElement("div");
		app.className = "gc-app";
		const sidebar = document.createElement("aside");
		sidebar.className = "gc-sidebar";
		sidebar.innerHTML = `<div class="gc-brand"><span class="gc-brand-icon"><i class="bi bi-heart-pulse-fill"></i></span><span><strong>GlucoControl</strong><small>Seguimiento familiar</small></span></div><nav class="gc-nav" aria-label="Navegación principal">${Object.entries(GlucoControlApplication.pages).map(([key, [title, icon]]) => `<a href="#/${key}" data-page="${key}" class="gc-nav-link"><i class="bi ${icon}"></i><span>${title}</span></a>`).join("")}</nav><div class="gc-local-note"><i class="bi bi-shield-lock"></i><span>Los datos se guardan en este dispositivo. LocalStorage no ofrece cifrado ni control de acceso.</span></div>`;
		const main = document.createElement("main");
		main.className = "gc-main";
		const top = document.createElement("header");
		top.className = "gc-topbar";
		top.innerHTML = `<button class="btn btn-light gc-menu-toggle" aria-label="Abrir menú"><i class="bi bi-list"></i></button><div class="gc-topbar-title"><span class="text-muted small">PANEL DE SEGUIMIENTO</span><strong id="gc-route-title">Resumen</strong></div><div class="gc-patient-quick"><label for="gc-active-patient" class="form-label mb-0 small">Paciente</label><select class="form-select form-select-sm" id="gc-active-patient" aria-label="Paciente activo"></select></div>`;
		const pageHost = document.createElement("section");
		pageHost.className = "gc-page-host";
		main.append(top, pageHost);
		app.append(sidebar, main);
		this.root.replaceChildren(app);
		this.sidebar = sidebar;
		this.pageHost = pageHost;
		this.patientSelect = top.querySelector("select");
		this.updatePatientOptions();
		this.patientSelect.addEventListener("change", () => {
			this.controller.selectPatient(this.patientSelect.value);
			this.navigate(this.routeFromHash());
		});
		top.querySelector(".gc-menu-toggle").addEventListener("click", () => sidebar.classList.toggle("is-open"));
		sidebar.querySelectorAll("[data-page]").forEach(link => link.addEventListener("click", () => sidebar.classList.remove("is-open")));
	}

	updatePatientOptions() {
		const patients = this.service.all("patients").filter(item => item.active !== false);
		if (!patients.some(item => item.id === this.selectedPatientId)) {
			this.selectedPatientId = patients[0]?.id ?? "";
			this.service.setPreference("selectedPatientId", this.selectedPatientId);
		}
		this.patientSelect.innerHTML = `<option value="">${patients.length ? "Selecciona un paciente" : "Registra un paciente"}</option>` + patients.map(item => `<option value="${this.escape(item.id)}" ${item.id === this.selectedPatientId ? "selected" : ""}>${this.escape([item.firstName, item.lastName].filter(Boolean).join(" "))}</option>`).join("");
		this.patientSelect.value = this.selectedPatientId;
	}

	escape(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }

	async navigate(key) {
		const [title, , Page] = GlucoControlApplication.pages[key] ?? GlucoControlApplication.pages.dashboard;
		await this.currentPage?.destroy();
		this.currentPage = new Page(this.context);
		this.pageHost.replaceChildren(await this.currentPage.mount());
		this.root.querySelector("#gc-route-title").textContent = title;
		this.sidebar.querySelectorAll("[data-page]").forEach(link => link.classList.toggle("active", link.dataset.page === key));
		this.updatePatientOptions();
	}

	refresh() { this.updatePatientOptions(); return this.navigate(this.routeFromHash()); }
	activePatient() { return this.service.find("patients", this.selectedPatientId); }
	showError(error) {
		console.error("GlucoControl navigation failed", error);
		this.pageHost.innerHTML = `<div class="alert alert-danger" role="alert"><strong>No se pudo cargar esta sección.</strong><div>${this.escape(error.message)}</div></div>`;
	}
}
