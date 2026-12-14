
import { state } from "../core/state.js";
import { PatientService } from "../services/patient.service.js";

export const DashboardView = {

    render() {

        const patients = PatientService.getActive();
        const patient = state.get("currentPatient");

        return `

            <div class="page-header">

                <div>
                    <h1 class="page-title">
                        Dashboard
                    </h1>

                    <p class="page-subtitle">
                        Resumen general de GlucoControl
                    </p>
                </div>

                <button class="btn btn-primary"
                        data-action="new-patient">
                    + Nuevo paciente
                </button>

            </div>

            <div class="form-grid">

                <div class="card">
                    <div class="card-title">
                        Pacientes registrados
                    </div>

                    <h2>${patients.length}</h2>
                </div>

                <div class="card">
                    <div class="card-title">
                        Expediente seleccionado
                    </div>

                    <h2>
                        ${patient
                            ? LayoutSafe(patient.name)
                            : "Ninguno"
                        }
                    </h2>
                </div>

            </div>

            <br>

            <div class="card">

                <h3 class="card-title">
                    Bienvenido a GlucoControl
                </h3>

                <p class="page-subtitle">
                    Seleccione un paciente para consultar
                    y registrar sus mediciones.
                </p>

                <br>

                <button class="btn btn-primary"
                        data-action="go-patients">
                    Administrar pacientes
                </button>

            </div>
        `;
    }
};

function LayoutSafe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
