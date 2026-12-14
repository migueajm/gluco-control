
import { state } from "../core/state.js";

export const LayoutView = {

    render(content) {

        const patient = state.get("currentPatient");

        return `
            <div class="app-layout">

                <aside class="sidebar">

                    <div class="sidebar-brand">
                        ♥ GlucoControl
                    </div>

                    <div class="sidebar-section">

                        <div class="sidebar-label">
                            General
                        </div>

                        <a href="#dashboard"
                           class="sidebar-link"
                           data-route="dashboard">
                           ◫ Dashboard
                        </a>

                        <a href="#patients"
                           class="sidebar-link"
                           data-route="patients">
                           ♙ Pacientes
                        </a>

                    </div>

                    <div class="sidebar-section">

                        <div class="sidebar-label">
                            Expediente
                        </div>

                        <a href="#glucose"
                           class="sidebar-link"
                           data-route="glucose">
                           ◉ Glucosa
                        </a>

                        <a href="#pressure"
                           class="sidebar-link"
                           data-route="pressure">
                           ♥ Presión arterial
                        </a>

                        <a href="#reports"
                           class="sidebar-link"
                           data-route="reports">
                           ▥ Reportes
                        </a>

                    </div>

                </aside>

                <main class="main-container">

                    <header class="topbar">

                        <strong>Control de salud</strong>

                        <div>
                            ${
                                patient
                                ? `Expediente: ${this.escape(patient.name)}`
                                : "Seleccione un paciente"
                            }
                        </div>

                    </header>

                    <section class="content">
                        ${content}
                    </section>

                </main>

            </div>
        `;
    },

    escape(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }
};
