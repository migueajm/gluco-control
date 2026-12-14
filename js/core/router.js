
import { state } from "./state.js";
import { LayoutView } from "../views/layout.view.js";

import { DashboardView } from "../views/dashboard.view.js";
import { PatientsView } from "../views/patients.view.js";
import { GlucoseView } from "../views/glucose.view.js";
import { PressureView } from "../views/pressure.view.js";

const routes = {
    dashboard: () => DashboardView.render(),
    patients: () => PatientsView.render(),
		pressure: () => PressureView.render(),
    glucose: () => GlucoseView.render(),
    reports: () => `
        <div class="card">
            <h2>Reportes</h2>
            <p>Módulo pendiente de implementación.</p>
        </div>
    `
};

export const Router = {

    navigate(route) {

        if (!routes[route]) {
            route = "dashboard";
        }

        if (
            ["glucose", "pressure", "reports"].includes(route) &&
            !state.get("currentPatient")
        ) {
            route = "patients";
            window.location.hash = route;
        }

        state.setCurrentView(route);

        this.render();
    },

    render() {

        const route = state.get("currentView");

        const view = routes[route] ?? routes.dashboard;

        document.getElementById("app").innerHTML =
            LayoutView.render(view());

        document.querySelectorAll("[data-route]").forEach(link => {

            link.classList.toggle(
                "active",
                link.dataset.route === route
            );
        });
    },

    init() {

        window.addEventListener("hashchange", () => {

            const route = window.location.hash.slice(1) || "dashboard";

            this.navigate(route);
        });

        this.navigate(
            window.location.hash.slice(1) || "dashboard"
        );
    }
};
