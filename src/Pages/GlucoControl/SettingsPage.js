import GlucoPage from "./GlucoPage.js";
import GlucoControlStore from "../../Services/GlucoControl/GlucoControlStore.js";

export default class SettingsPage extends GlucoPage {
	async mount() {
		const root = this.root();
		const data = this.store.backup();
		const bytes = new Blob([JSON.stringify(data)]).size;
		const records = ["patients", "glucoseGoals", "bloodPressureGoals", "glucose", "bloodPressure"].reduce((total, key) => total + data[key].length, 0);
		root.html(`${this.heading("PREFERENCIAS", "Configuración general", "Preferencias de esta aplicación en este dispositivo.")}<div class="gc-content-grid"><section class="gc-panel"><h2>Dashboard</h2><label for="gc-default-range" class="form-label">Rango de fechas predeterminado</label><select class="form-select" id="gc-default-range"><option value="7">Últimos 7 días</option><option value="15">Últimos 15 días</option><option value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option><option value="month">Mes actual</option><option value="all">Todo el historial</option></select><div class="form-text">Puedes cambiar el rango en cualquier momento desde el dashboard.</div></section><section class="gc-panel"><h2>Almacenamiento local</h2><div class="gc-settings-facts"><div><small>Esquema de datos</small><strong>${GlucoControlStore.VERSION}</strong></div><div><small>Registros guardados</small><strong>${records}</strong></div><div><small>Tamaño aproximado</small><strong>${this.formatBytes(bytes)}</strong></div></div><p class="text-muted mt-3 mb-0">La información se guarda en LocalStorage de este navegador. LocalStorage no cifra los datos ni evita el acceso de otras personas que usen este perfil del navegador. El espacio disponible depende del navegador.</p></section></div><section class="gc-panel mt-3"><h2>Eliminar todos los datos</h2><p class="text-muted">Descarga un respaldo local antes de borrar pacientes, metas y mediciones.</p><button class="btn btn-danger" id="gc-delete-all"><i class="bi bi-trash me-1"></i>Crear respaldo y eliminar todos los datos</button></section>`);
		root.qs("#gc-default-range").value = this.store.getPreference("dashboardRange", "30");
		root.qs("#gc-default-range").addEventListener("change", event => {
			this.store.setPreference("dashboardRange", event.target.value);
			this.app.dashboardFilters = { ...this.app.dashboardFilters, range: event.target.value };
		});
		root.qs("#gc-delete-all").addEventListener("click", () => {
			if (!confirm("Se descargará un respaldo JSON y se eliminarán de este navegador todos los pacientes, metas e historiales. ¿Continuar?")) return;
			try {
				const blob = new Blob([JSON.stringify(this.store.backup(), null, 2)], { type: "application/json" });
				const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = `glucocontrol-previo-al-borrado-${Date.now()}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
				this.store.clearAll();
				this.app.controller.selectPatient("");
				alert("Se creó un respaldo y se eliminaron los registros locales.");
				this.app.refresh();
			} catch (error) { alert(error.message); }
		});
		return root.mount();
	}
	formatBytes(value) { return value < 1024 ? `${value} B` : `${(value / 1024).toFixed(1)} KB`; }
}
