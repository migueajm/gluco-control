import GlucoControlApplication from "./GlucoControl/GlucoControlApplication.js";

document.addEventListener("DOMContentLoaded", () => {
	const root = document.querySelector("#app-container");
	try {
		const application = new GlucoControlApplication(root);
		window.glucoControl = application;
		application.start().catch(error => application.showError(error));
	} catch (error) {
		console.error("GlucoControl failed to start", error);
		root.innerHTML = `<main class="gc-start-error"><h1>No se pudo iniciar GlucoControl</h1><p>${String(error.message).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char])}</p></main>`;
	}
});
