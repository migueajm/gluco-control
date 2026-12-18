import Component from "../Core/Component.js";

export default class Form extends Component {
    
    constructor(container, tag = "form") {
        super(container, tag);
        this.addClass('row');
        this.controls = new Map();
    }
    register(control) {
        this.controls.set(control.name, control);
        return this;
    }
    getControl(name) {
        return this.controls.get(name);
    }
    getControls() {
        return [...this.controls.values()];
    }
}