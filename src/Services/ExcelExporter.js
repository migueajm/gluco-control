
export default class ExcelExporter {

	/**
	 * 
	 * @param {Array} data array<string|object(key: value)>
	 * @param {string} filename
	 * @param {Object} options
	 * @returns 
	 */
	static export(data, filename = 'export-data', options = {}) {
		this.validateXLSX();
		if (!Array.isArray(data) || data.length === 0) {
			throw new Error('No data provided for export.');
		}
		const workbook = XLSX.utils.book_new();
		const worksheet = this.createWorksheet(data, options);
		XLSX.utils.book_append_sheet(
			workbook,
			worksheet,
			options.sheetName || 'Data'
		);
		XLSX.writeFile(workbook, `${filename}.xlsx`);
		return this;
	}

	/**
	 * Exports multiple sheets within the same file.
	 * Each element must contain:
	 * {
	 *   name: string,
	 *   data: Array, array<string|object<key: value>>
	 *   headers?: Array,
	 *   autoWidth?: boolean
	 * }
	 * @param {Array} sheets array<object>
	 * @param {string} filename
	 * @param {Object} options
	 */
	static exportMultiple(sheets, filename = 'export-data', options = {}) {
		this.validateXLSX();
		if (!Array.isArray(sheets) || sheets.length === 0) {
			throw new Error('No sheets provided for export.');
		}
		const workbook = XLSX.utils.book_new();
		const usedNames = new Set();
		sheets.forEach((sheet, index) => {
			if (!sheet || !Array.isArray(sheet.data)) {
				throw new Error(`Invalid data for sheet at index ${index}.`);
			}
			const name = this.normalizeSheetName(
				sheet.name || `Sheet ${index + 1}`,
				usedNames
			);
			const worksheet = this.createWorksheet(
				sheet.data,
				{
					...options,
					...sheet,
					autoWidth: sheet.autoWidth ?? options.autoWidth ?? true
				}
			);
			XLSX.utils.book_append_sheet(
				workbook,
				worksheet,
				name
			);
		});
		XLSX.writeFile(workbook, `${filename}.xlsx`);
		return this;
	}
	static createWorksheet(data, options = {}) {
		const {
			headers = null,
			autoWidth = true
		} = options;
		if (data.length === 0) {
			const worksheet = XLSX.utils.aoa_to_sheet([headers || []]);
			if (autoWidth) this.setColumnWidths(worksheet);
			return worksheet;
		}
		const isJSON =
			typeof data[0] === 'object' &&
			data[0] !== null &&
			!Array.isArray(data[0]);
		const worksheet = isJSON
			? this.fromJSON(data, headers)
			: this.fromArray(data, headers);
		if (autoWidth) {
			this.setColumnWidths(worksheet);
		}
		return worksheet;
	}
	static fromArray(data, headers = null) {
		const rows = headers
			? [headers, ...data]
			: data;
		return XLSX.utils.aoa_to_sheet(rows);
	}
	static fromJSON(data, headers = null) {
		const keys = headers || [
			...new Set(data.flatMap(item => Object.keys(item)))
		];
		const rows = [
			keys,
			...data.map(item =>
				keys.map(key => {
					const value = item[key] ?? '';
					return value !== null && typeof value === 'object'
						? JSON.stringify(value)
						: value;
				})
			)
		];
		return XLSX.utils.aoa_to_sheet(rows);
	}
	static setColumnWidths(worksheet) {
		if (!worksheet['!ref']) return;
		const range = XLSX.utils.decode_range(worksheet['!ref']);
		const widths = [];
		for (let column = range.s.c; column <= range.e.c; column++) {
			let maxWidth = 10;
			for (let row = range.s.r; row <= range.e.r; row++) {
				const cell = worksheet[
					XLSX.utils.encode_cell({ r: row, c: column })
				];
				const value = cell?.v?.toString() || '';
				maxWidth = Math.max(
					maxWidth,
					value.length + 2
				);
			}
			widths.push({
				wch: Math.min(maxWidth, 50)
			});
		}
		worksheet['!cols'] = widths;
	}
	static normalizeSheetName(name, usedNames) {
		const baseName = String(name)
			.replace(/[\\/?*:[\]]/g, '')
			.trim()
			.slice(0, 31) || 'Data';
		let nameToUse = baseName;
		let counter = 1;
		while (usedNames.has(nameToUse.toLowerCase())) {
			const suffix = ` (${counter++})`;
			nameToUse = `${baseName.slice(0, 31 - suffix.length)}${suffix}`;
		}
		usedNames.add(nameToUse.toLowerCase());
		return nameToUse;
	}
	static validateXLSX() {
		if (typeof XLSX === 'undefined') {
			throw new Error('XLSX library is not available.');
		}
	}
}
