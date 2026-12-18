import FormBuilder from "./FormBuilder.js";

import TextInput from "../Components/FormControl/TextInput.js";
import PasswordInput from "../Components/FormControl/PasswordInput.js";
import FileInput from "../Components/FormControl/FileInput.js";
import ImageInput from "../Components/FormControl/ImageInput.js";
import Select from "../Components/FormControl/Select.js";
import Checkbox from "../Components/FormControl/Checkbox.js";
import Switch from "../Components/FormControl/Switch.js";
import Radio from "../Components/FormControl/Radio.js";
import Textarea from "../Components/FormControl/Textarea.js";
import Section from "../Components/FormControl/Section.js";
import EmailInput from "../Components/FormControl/EmailInput.js";
import NumberInput from "../Components/FormControl/NumberInput.js";
import ButtonControl from "../Components/FormControl/ButtonControl.js";
export default class FormRegistry {
	static register() {
		FormBuilder.register(
			"section",
			Section
		);
		FormBuilder.register(
			"text",
			TextInput
		);
		FormBuilder.register(
			"date",
			TextInput
		);
		FormBuilder.register(
			"datetime-local",
			TextInput
		);
		FormBuilder.register(
			"url",
			TextInput
		);
		FormBuilder.register(
			"time",
			TextInput
		);
		FormBuilder.register(
			"tel",
			TextInput
		);
		FormBuilder.register(
			"color",
			TextInput
		);
		FormBuilder.register(
			"number",
			NumberInput
		);
		FormBuilder.register(
			"email",
			EmailInput
		);
		FormBuilder.register(
			"password",
			PasswordInput
		);
		FormBuilder.register(
			"file",
			FileInput
		);
		FormBuilder.register(
			"image",
			ImageInput
		);
		FormBuilder.register(
			"select",
			Select
		);
		FormBuilder.register(
			"checkbox",
			Checkbox
		);
		FormBuilder.register(
			"switch",
			Switch
		);
		FormBuilder.register(
			"radio",
			Radio
		);
		FormBuilder.register(
			"textarea",
			Textarea
		);
		FormBuilder.register(
			"button",
			ButtonControl
		);
	}
}
