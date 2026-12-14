
class AppState {

    constructor() {
        this.state = {
            currentPatient: null,
            currentView: "dashboard",
            patients: [],
            loading: false
        };

        this.listeners = new Map();
    }

    get(key) {
        return this.state[key];
    }

    set(key, value) {
        const previousValue = this.state[key];

        this.state[key] = value;

        this.notify(key, value, previousValue);
    }

    subscribe(key, callback) {

        if (!this.listeners.has(key)) {
            this.listeners.set(key, new Set());
        }

        this.listeners.get(key).add(callback);

        return () => {
            this.listeners.get(key).delete(callback);
        };
    }

    notify(key, value, previousValue) {

        const callbacks = this.listeners.get(key);

        if (!callbacks) return;

        callbacks.forEach(callback => {
            callback(value, previousValue);
        });
    }

    setCurrentPatient(patient) {
        this.set("currentPatient", patient);
    }

    clearCurrentPatient() {
        this.set("currentPatient", null);
    }

    setCurrentView(view) {
        this.set("currentView", view);
    }
}

export const state = new AppState();
