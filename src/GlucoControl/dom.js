export function escapeHtml(value = "") {
	return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

export function today() { return new Date().toISOString().slice(0, 10); }

export function button(label, icon, className = "btn btn-outline-primary") {
	const element = document.createElement("button");
	element.type = "button";
	element.className = className;
	element.innerHTML = `<i class="bi ${escapeHtml(icon)} me-1" aria-hidden="true"></i>${escapeHtml(label)}`;
	return element;
}

export function badge(status, label) {
	const tone = ({ "in-range": "success", low: "warning", high: "danger", out: "danger", none: "secondary" })[status] ?? "secondary";
	return `<span class="badge text-bg-${tone}">${escapeHtml(label)}</span>`;
}

export function field(label, name, type = "text", value = "", options = {}) {
	const id = `field-${name}`;
	let input;
	if (options.choices) {
		input = document.createElement("select");
		input.className = "form-select";
		input.innerHTML = options.choices.map(([key, text]) => `<option value="${escapeHtml(key)}" ${String(key) === String(value) ? "selected" : ""}>${escapeHtml(text)}</option>`).join("");
	} else {
		input = document.createElement("input");
		input.type = type;
		input.className = "form-control";
		input.value = value ?? "";
	}
	input.name = name;
	input.id = id;
	if (options.required) input.required = true;
	if (options.min != null) input.min = options.min;
	if (options.max != null) input.max = options.max;
	if (options.step != null) input.step = options.step;
	const wrap = document.createElement("div");
	wrap.className = options.col ?? "col-12 col-md-6";
	wrap.innerHTML = `<label class="form-label" for="${id}">${escapeHtml(label)}</label>`;
	wrap.append(input);
	return wrap;
}
