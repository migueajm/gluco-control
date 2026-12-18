import AppPage from "../../Core/AppPage.js";
import Component from "../../Core/Component.js";

export default class GlucoPage extends AppPage {
	constructor(context) { super(context); this.store = context.resolve("store"); this.app = context.resolve("app"); }
	root(className = "gc-page") { const component = new Component(this.context.container, "div", className); this.element = component.mount(); return component; }
	heading(eyebrow, title, description = "") { return `<div class="gc-page-heading"><span class="gc-eyebrow">${eyebrow}</span><div><h1>${title}</h1><p>${description}</p></div></div>`; }
	patientId() { const patient = this.app.activePatient(); if (!patient) throw new Error("Primero registra y selecciona un paciente."); return patient.id; }
	refresh() { this.app.refresh(); }
}
