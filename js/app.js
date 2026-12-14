
import { state } from "./core/state.js";
import { Router } from "./core/router.js";
import { Events } from "./core/events.js";
import { PatientService } from "./services/patient.service.js";

const SESSION_KEY =
    "glucocontrol:v1:session:currentPatientId";

function restorePatient() {

    const patientId = localStorage.getItem(SESSION_KEY);

    if (!patientId) return;

    const patient = PatientService.getById(patientId);

    if (patient?.active) {
        state.setCurrentPatient(patient);
    } else {
        localStorage.removeItem(SESSION_KEY);
    }
}

function init() {

    try {

        // Recuperar pacientes
        state.set("patients", PatientService.getAll());

        // Recuperar último expediente
        restorePatient();

        // Registrar eventos
        Events.init();

        // Mantener el expediente seleccionado
        state.subscribe("currentPatient", patient => {

            if (patient) {
                localStorage.setItem(
                    SESSION_KEY,
                    patient.id
                );
            } else {
                localStorage.removeItem(SESSION_KEY);
            }
        });

        // Iniciar navegación
        Router.init();

        console.log("GlucoControl iniciado correctamente.");

    } catch (error) {

        console.error(error);

        document.getElementById("app").innerHTML = `
            <div class="empty-state">
                <h2>No fue posible iniciar GlucoControl</h2>
                <p>Compruebe el almacenamiento del navegador.</p>
            </div>
        `;
    }
}

init();
