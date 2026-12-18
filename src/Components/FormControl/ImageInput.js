import FileInput from "./FileInput.js";

export default class ImageInput extends FileInput {
	mount() {
		if (this.preview) return this.element;
		const element = super.mount();
		this.element.classList.add("image-input");
		this.preview = document.createElement("img");
		this.preview.className = "image-input-preview";
		this.preview.alt = this.props.labelKey
			? this.t(this.props.labelKey)
			: this.props.label ?? this.name;
		this.preview.hidden = true;
		this.element.insertBefore(this.preview, this.feedbackElement);
		this.setPreview(this.props.src);
		return element;
	}

	applyAttributes() {
		super.applyAttributes();
		this.control.accept = this.props.accept || "image/*";
		this.control.multiple = false;
	}

	applyEvents() {
		this.control.addEventListener("change", () => this.updatePreview());
		super.applyEvents();
	}

	updatePreview() {
		this.reader?.abort();
		this.reader = null;
		const file = this.control.files[0];
		if (!file) {
			this.setPreview(this.props.src);
			return;
		}
		const reader = new FileReader();
		this.reader = reader;
		reader.addEventListener("load", () => {
			if (this.reader === reader) this.setPreview(reader.result);
		});
		reader.addEventListener("error", () => {
			if (this.reader === reader) this.setPreview(this.props.src);
		});
		reader.readAsDataURL(file);
	}

	setPreview(src) {
		if (!this.preview) return this;
		this.preview.hidden = !src;
		if (src) this.preview.src = src;
		else this.preview.removeAttribute("src");
		return this;
	}

	clear() {
		super.clear();
		this.reader?.abort();
		this.reader = null;
		return this.setPreview(this.props.src);
	}

	remove() {
		this.reader?.abort();
		this.reader = null;
		return super.remove();
	}
}
