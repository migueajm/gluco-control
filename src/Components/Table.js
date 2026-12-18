import Component from "../Core/Component.js";
import ExcelExporter from "../Services/ExcelExporter.js";
import Empty from "./Empty.js";
import Icon from "./Icon.js";
import Loading from "./Loading.js";
import Modal from "./Modal.js";

export default class Table extends Component {
	static registry = new Map();
	#loading = {
		show: () => {
			const body = this.#container
				?.querySelector('.dt-scroll-body');
			if(!body) return;
			body.innerHTML = this.loadingElement.innerHTML;
		},
		hide: () => {
			this.#container
				?.querySelector('.dt-loading-body')
				?.remove();
		}
	}

	#container = this.dataTableInstance?.table().container();

	constructor(container, id) {
		super(container, "table");
		Table.registry.set(id, this);
		this.id(id || `table-${Math.random().toString(36).substring(2, 9)}`);
		this.addClass("table");
		this.attr("style", 'width: 100%;');
		this.thead = new Component(container, 'thead').mount();
		this.tbody = new Component(container, 'tbody').mount();
		this.element.append(this.thead, this.tbody);
		this.dataTableInstance = null;
		this.dataTableOptions = null;
		this.selectedRows = new Map();
		this.checkboxKey = null;
		this.selectionContainer = null;
		this.serverSide = false;
		this.handleSelectionChange = this.onSelectionChange.bind(this);
		this.handleTableDraw = () => {
			const emptyCell = this.dataTableInstance?.table().container().querySelector('td.dt-empty');
			if (emptyCell) {
					emptyCell.colSpan = this.dataTableInstance.columns().count();
			}
			this.syncCheckboxes();
			this.initTooltips();
		};
		this.unsubscribeLanguage = this.events.on(
			"language.changed",
			() => this.refreshDataTableLanguage()
		);
		this.loadingElement = (new Loading(container))
			.addClass('dt-loading-body').element;
	}
	static find(id) {
		return Table.registry.get(id) || null;
	}
	headers(headers) {
		if (this.dataTableInstance) {
			console.warn("You cannot modify the headers directly using Vanilla JS if DataTables is active.");
			return this;
		}
		const tr = new Component(this.container, 'tr').mount();
		headers.forEach(text => {
			const th = new Component(this.container, 'th');
			th.text(text);
			tr.appendChild(th.mount());
		});
		this.thead.innerHTML = "";
		this.thead.appendChild(tr);
		return this;
	}
	row(data) {
		if (this.dataTableInstance) {
			console.warn("You cannot add rows using Vanilla JS if DataTables is active. Use 'setData()'.");
			return this;
		}
		const tr = new Component(this.container, 'tr').mount();
		data.forEach(item => {
			const td = new Component(this.container, 'td');
			if (item && typeof item.mount === 'function') {
				td.appendChild(item.mount());
			} else {
				td.text(item);
			}
			tr.appendChild(td.mount());
		});
		this.tbody.appendChild(tr);
		return this;
	}
	rows(rows) {
		if (this.dataTableInstance) {
			console.warn("You cannot add rows using Vanilla JS if DataTables is active. Use 'setData()'.");
			return this;
		}
		rows.forEach(row => this.row(row));
		return this;
	}
	getDataTableLanguage() {
		const keys = [
			"emptyTable", "info", "infoEmpty", "infoFiltered", "loadingRecords",
			"lengthMenu", "processing", "search", "zeroRecords"
		];
		return {
			...Object.fromEntries(keys.map(key => [key, this.t(key)])),
			entries: {
				_: this.t("dtEntries"),
				1: this.t("dtEntry")
			},
			lengthLabels: {
				"-1": this.t("dtAll")
			},
			aria: {
				orderable: this.t("dtOrderable"),
				orderableReverse: this.t("dtOrderableReverse"),
				orderableRemove: this.t("dtOrderableRemove"),
				paginate: {
					...Object.fromEntries(
						["first", "last", "next", "previous"].map(
							key => [key, this.t(key)]
						)
					),
					number: this.t("dtPageNumber")
				}
			},
			paginate: Object.fromEntries(
				["first", "last", "next", "previous"].map(
					key => [key, this.t(key)]
				)
			)
		};
	}

	initDataTable(options = {}) {
		if (this.dataTableInstance) return this;
		if (Object.hasOwn(options, "url")) {
			throw new Error("URL option is not supported in this implementation.");
		}
		const config = { ...options };
		if (Object.hasOwn(options, "data") && !options.columns) {
			if (!options.data) {
				throw new Error("Invalid data provided");
			}
			const existColumnsDefs = Object.hasOwn(options, "columnDefs");
			let columns = {};
			if (existColumnsDefs && options.columnDefs) {
				if(options.columnDefs.length > 1){
					options.columnDefs.forEach(v => {
							if(v.titleKey){
								columns[v.titleKey] = null;
							}
					});
				}
			}
			config.columns = Object.keys(options.data[0] || columns).map(key => ({
				titleKey: key,
				data: key
			}));
			if (Object.hasOwn(options, "actions") && options.actions) {
				config.columns = [...config.columns, ...options.actions];
				if (!existColumnsDefs || !config.columnDefs) {
					config.columnDefs = [];
				}
				config.columnDefs.push({
					targets: -1,
					className: "all",
					searchable: false
				});
			}
		}
		this.dataTableOptions = {
			...config,
			...(config.columns && {
				columns: config.columns.map(column => ({ ...column }))
			})
		};
		const language = this.getDataTableLanguage();
		language.emptyTable = new Empty(this.container)
			.element.innerHTML;
		config.language = {
			...language,
			...options.language,
			entries: {
				...language.entries,
				...options.language?.entries
			},
			lengthLabels: {
				...language.lengthLabels,
				...options.language?.lengthLabels
			},
			aria: {
				...language.aria,
				...options.language?.aria,
				paginate: {
					...language.aria.paginate,
					...options.language?.aria?.paginate
				}
			},
			paginate: {
				...language.paginate,
				...options.language?.paginate
			}
		};
		if (config.columns) {
			config.columns = config.columns.map(({ titleKey, ...column }) => ({
				...column,
				...(titleKey != null && {
					title: this.t(titleKey)
				})
			}));
			this.element.replaceChildren();
		}
		const tableInstance = this;
		config.initComplete = function () {
			const api = this.api();
			const lastIndex = api.columns().count() - 1;
			api.columns().every(function (index) {
				let column = this;
				let input = document.createElement("input");
				input.value = column.search();
				input.name = 'dt-' + index;
				column.header().appendChild(input);
				input.classList.add("form-control");
				if (
					(
						index === lastIndex &&
						(['Acciones', 'Actions'].some(title =>
							this.header()
								.querySelector('.dt-column-title')
								?.textContent?.includes(title)
						))
					) ||
					this.header().classList.contains('dt-checkbox-column')
				) {
					input.style.display = 'none';
					this.header()
						.querySelector('.dt-column-title')
						.setAttribute(
							'style',
							index == 0
								? ''
								: 'position: relative; top: -1.3rem'
						);
				}
				input.addEventListener("keyup", () => {
					if (column.search() !== input.value) {
						column.search(input.value).draw();
					}
				});
			});
			this.api().columns.adjust();
			if(options.hasOwnProperty('export') && options.export){
				tableInstance.createExportButton(
					this.api().table().container()
				);
			}
		};
		if (options.hasOwnProperty('checkboxes')) {
			config.responsive = {
				details: {
					type: 'column',
					target: 1
				}
			};

			if (config.columns?.[0]) {
				config.columns[0].className = [
					config.columns[0].className,
					'dtr-control'
				].filter(Boolean).join('');
			}
		}
		config.ordering = options.ordering ?? false;
		config.scrollY = Object.hasOwn(options, "scrollY")
			? options.scrollY
			: "100px";
		config.scrollCollapse = Object.hasOwn(options, "scrollCollapse")
			? options.scrollCollapse
			: true;
		if (
			typeof options.checkboxes === "object" &&
			options.checkboxes !== null &&
			options.checkboxes.hasOwnProperty("key")
		) {
			this.checkboxKey = options.checkboxes.key;
			this.serverSide = config.serverSide === true;
			const selectAllTitle = `
				<div class="dt-select-header">
					<input
						class="dt-select-all form-check-input"
						type="checkbox"
						aria-label="Select all"
					/>
					<span class="dt-selected-count"></span>
    	</div>
			`;
			const originalColumns = config.columns || [];
			config.columns = [
				{
					title: selectAllTitle,
					data: this.checkboxKey,
					orderable: false,
					searchable: false,
					className: "dt-checkbox-column all",
					render: (data, type) => {
						if (type !== 'display') {
							return data;
						}
						const key = this.normalizeKey(data);
						const checked = key !== null &&
							this.selectedRows.has(key)
							? 'checked'
							: '';
						const value = this.escapeAttribute(key ?? '');
						return `
							<input
								type="checkbox"
								class="dt-row-select form-check-input"
								value="${value}"
								${checked}
								aria-label="Select row"
							/>
						`;
					}
				},
				...originalColumns
			];
			const originalDefs = config.columnDefs || [];
			config.columnDefs = [
				{
					targets: 0,
					orderable: false,
					searchable: false,
					className: "dt-checkbox-column all"
				},
				...originalDefs.map(def => ({
					...def,
					targets: Array.isArray(def.targets)
						? def.targets.map(target =>
							typeof target === 'number' && target >= 0
								? target + 1
								: target
						)
						: (
							typeof def.targets === 'number' &&
								def.targets >= 0
								? def.targets + 1
								: def.targets
						)
				}))
			];
		}
		this.dataTableInstance = new DataTable(this.element, config);
		this.thead = this.element.tHead;
		this.tbody = this.element.tBodies[0];
		if (this.checkboxKey) {
			this.selectionContainer =
				this.dataTableInstance.table().container();
			this.selectionContainer.addEventListener(
				'change',
				this.handleSelectionChange
			);
			this.dataTableInstance.on(
				'preDraw',
				this.#loading.show
			);
			this.dataTableInstance.on(
				'draw',
				this.handleTableDraw
			);
			this.dataTableInstance.on(
				'processing', (e, settings, processing) => processing
					? this.#loading.show()
					: this.#loading.hide()
			);
			this.handleTableDraw();
			this.syncCheckboxes();
		}
		this.setupViewportScroll();
		setTimeout(
			() => {
				document.querySelectorAll('.dt-input')
					.forEach(input => {
						if (!input.classList.contains("form-control")) {
							input.classList.add("form-control");
						}
					});
			},
			500
		);
		return this;
	}
	normalizeKey(value) {
		if (value === null || value === undefined) {
			return null;
		}

		return String(value);
	}
	escapeAttribute(value) {
		return String(value).replace(/[&<>"']/g, char => ({
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
			"'": '&#39;'
		})[char]);
	}
	select(value) {
		const key = this.normalizeKey(value);
		if (key === null) return this;
		this.selectedRows.set(key, value);
		this.syncCheckboxes();
		return this;
	}
	deselect(value) {
		const key = this.normalizeKey(value);
		if (key === null) return this;
		this.selectedRows.delete(key);
		this.syncCheckboxes();
		return this;
	}
	hasSelected(value) {
		const key = this.normalizeKey(value);
		return key !== null && this.selectedRows.has(key);
	}
	getSelected() {
		return Array.from(this.selectedRows.values());
	}
	getSelectedCount() {
		return this.selectedRows.size;
	}
	getSelectedRows() {
		if (!this.dataTableInstance || !this.checkboxKey) {
			return [];
		}
		const selected = this.selectedRows;
		return this.dataTableInstance
			.rows()
			.data()
			.toArray()
			.filter(row => {
				return selected.has(
					this.normalizeKey(row[this.checkboxKey])
				);
			});
	}
	selectAll() {
		if (!this.dataTableInstance || !this.checkboxKey) {
			return this;
		}
		const rows = this.dataTableInstance
			.rows({ search: 'applied' })
			.data()
			.toArray();
		rows.forEach(row => {
			const value = row[this.checkboxKey];
			const key = this.normalizeKey(value);
			if (key !== null) {
				this.selectedRows.set(key, value);
			}
		});
		this.syncCheckboxes();
		return this;
	}
	deselectAll() {
		if (!this.dataTableInstance || !this.checkboxKey) {
			return this;
		}
		const rows = this.dataTableInstance
			.rows({ search: 'applied' })
			.data()
			.toArray();
		rows.forEach(row => {
			const key = this.normalizeKey(row[this.checkboxKey]);
			if (key !== null) {
				this.selectedRows.delete(key);
			}
		});
		this.syncCheckboxes();
		return this;
	}
	clearSelection() {
		this.selectedRows.clear();
		this.syncCheckboxes();
		return this;
	}
	reconcileSelection() {
		if (
			!this.dataTableInstance ||
			!this.checkboxKey ||
			this.serverSide
		) {
			return this;
		}
		const currentKeys = new Set(
			this.dataTableInstance
				.rows()
				.data()
				.toArray()
				.map(row => this.normalizeKey(row[this.checkboxKey]))
				.filter(key => key !== null)
		);
		for (const key of this.selectedRows.keys()) {
			if (!currentKeys.has(key)) {
				this.selectedRows.delete(key);
			}
		}
		return this;
	}
	syncCheckboxes() {
		if (!this.dataTableInstance || !this.checkboxKey) {
			return this;
		}
		const api = this.dataTableInstance;
		this.reconcileSelection();
		this.tbody
			.querySelectorAll('.dt-row-select')
			.forEach(input => {
				input.checked = this.hasSelected(input.value);
			});
		const rows = api
			.rows({ search: 'applied' })
			.data()
			.toArray();
		const total = rows.length;
		const selected = rows.filter(row => {
			return this.hasSelected(row[this.checkboxKey]);
		}).length;
		const headers = this.selectionContainer
			?.querySelectorAll('.dt-select-all');
		if (!headers) return this;
		headers.forEach(header => {
			header.checked = total > 0 && selected === total;
			header.indeterminate =
				selected > 0 && selected < total;
			header.disabled = total === 0;
		});
		return this;
	}
	onSelectionChange(event) {
		const input = event.target;
		if (
			!(input instanceof HTMLInputElement) ||
			!input.matches('input.dt-row-select, input.dt-select-all')
		) {
			return;
		}
		if (input.matches('.dt-select-all')) {
			input.checked
				? this.selectAll()
				: this.deselectAll();
			this.updateSelectionCounter();
			return;
		}
		const tr = input.closest('tr');
		if (!tr) return;
		const row = this.dataTableInstance
			.row(tr)
			.data();
		if (!row) return;
		const value = row[this.checkboxKey];
		if (input.checked) {
			const key = this.normalizeKey(value);
			if (key !== null) {
				this.selectedRows.set(key, value);
			}
		} else {
			this.selectedRows.delete(
				this.normalizeKey(value)
			);
		}
		this.syncCheckboxes();
		this.updateSelectionCounter();
	}
	setupViewportScroll() {
		const wrapper = this.dataTableInstance
			.table()
			.container();
		wrapper.classList.add("dt-viewport-scroll");
		const navbar = document.querySelector(".app-navbar");
		const footer = document.querySelector(".custom-footer");
		this.scheduleViewportScroll = () => {
			if (this.viewportScrollFrame != null) return;
			this.viewportScrollFrame = requestAnimationFrame(() => {
				this.viewportScrollFrame = null;
				if (!wrapper.isConnected) return;
				const body = wrapper.querySelector(".dt-scroll-body");
				if (!body) return;
				const viewport = window.visualViewport;
				const viewportTop = viewport?.offsetTop ?? 0;
				const viewportBottom =
					viewportTop + (viewport?.height ?? window.innerHeight);
				const navbarBottom =
					navbar?.getBoundingClientRect().bottom ?? viewportTop;
				const footerHeight =
					footer?.getBoundingClientRect().height ?? 0;
				const top = Math.max(
					wrapper.getBoundingClientRect().top,
					navbarBottom,
					viewportTop
				);
				const available = Math.max(
					0,
					Math.floor(viewportBottom - top - footerHeight - 16)
				);
				const controlsHeight =
					wrapper.getBoundingClientRect().height -
					body.getBoundingClientRect().height;
				wrapper.style.maxHeight = `${available}px`;
				const bodyHeight = `${Math.max(0, Math.floor(available - controlsHeight))
					}px`;
				if (body.style.maxHeight !== bodyHeight) {
					body.style.maxHeight = bodyHeight;
					this.dataTableInstance.columns.adjust();
				}
			});
		};
		this.viewportScrollObserver = new ResizeObserver(
			this.scheduleViewportScroll
		);
		[wrapper, navbar, footer]
			.filter(Boolean)
			.forEach(element => {
				this.viewportScrollObserver.observe(element);
			});
		window.addEventListener(
			"resize",
			this.scheduleViewportScroll
		);
		window.visualViewport?.addEventListener(
			"resize",
			this.scheduleViewportScroll
		);
		this.dataTableInstance.on(
			"draw.dt.viewportScroll",
			this.scheduleViewportScroll
		);
		this.scheduleViewportScroll();
	}
	refreshDataTableLanguage() {
		const table = this.dataTableInstance;
		if (!table) return this;
		const page = table.page.info();
		const options = {
			...this.dataTableOptions,
			data: table.rows().data().toArray(),
			order: table.order().map(order => [...order]),
			pageLength: page.length,
			displayStart: page.start,
			search: {
				...this.dataTableOptions.search,
				search: table.search()
			},
			searchCols: table.columns().indexes().toArray().map(index => ({
				...this.dataTableOptions.searchCols?.[index],
				search: table.column(index).search()
			}))
		};
		this.destroyDataTable();
		return this.initDataTable(options);
	}
	setData(rows) {
		if (!this.dataTableInstance) {
			console.warn("DataTables is not initialized. Use '.rows()' for Vanilla JS.");
			return this;
		}
		if (this.checkboxKey) {
			const validKeys = new Set(
				rows
					.map(row => this.normalizeKey(row[this.checkboxKey]))
					.filter(key => key !== null)
			);
			for (const key of this.selectedRows.keys()) {
				if (!validKeys.has(key)) {
					this.selectedRows.delete(key);
				}
			}
		}
		this.dataTableInstance
			.clear()
			.rows.add(rows)
			.draw();
		return this;
	}
	clearTable() {
		this.clearSelection();
		if (this.dataTableInstance) {
			this.dataTableInstance.clear().draw();
		} else {
			this.tbody.innerHTML = "";
		}
		return this;
	}
	destroyDataTable() {
		this.viewportScrollObserver?.disconnect();
		if (this.viewportScrollFrame != null) {
			cancelAnimationFrame(this.viewportScrollFrame);
		}
		this.viewportScrollFrame = null;
		window.removeEventListener(
			"resize",
			this.scheduleViewportScroll
		);
		window.visualViewport?.removeEventListener(
			"resize",
			this.scheduleViewportScroll
		);
		if (this.selectionContainer) {
			this.selectionContainer.removeEventListener(
				'change',
				this.handleSelectionChange
			);
			this.selectionContainer = null;
		}
		if (this.dataTableInstance) {
			this.dataTableInstance.off(".viewportScroll");
			this.dataTableInstance.off(".selection");
			this.dataTableInstance.destroy();
			this.dataTableInstance = null;
		}
		return this;
	}
	remove() {
		this.unsubscribeLanguage?.();
		this.destroyDataTable();
		Table.registry.delete(this.element.id);
		if (
			this.element &&
			typeof this.element.remove === 'function'
		) {
			this.element.remove();
		}
	}
	destroy() {
		this.remove();
	}
	updateSelectionCounter() {
		const container = this.dataTableInstance.table().container();
		const counter = container.querySelector('span.dt-selected-count');
		const count = this.getSelectedCount();
		const total = count == 0 ? '' : count;
		counter.textContent = total;
	}


	createExportButton(container) {
		if (container.querySelector('.dt-export-buttons')) {
			return this;
		}
		let layoutRow = container.querySelector('.dt-layout-row');
		if (!layoutRow) {
			layoutRow = document.createElement('div');
			layoutRow.className = 'dt-layout-row';
			container.prepend(layoutRow);
		}
		let layoutCell = layoutRow.querySelector(
			'.dt-layout-cell.dt-layout-end'
		);
		if (!layoutCell) {
			layoutCell = document.createElement('div');
			layoutCell.className = 'dt-layout-cell dt-layout-end';
			layoutRow.appendChild(layoutCell);
		}
		const wrapper = document.createElement('div');
		wrapper.className = 'dt-export-buttons';
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'btn btn-export-excel btn-outline-success';
		button.innerHTML = `
			<i class="bi bi-download"></i>
			${this.t('export')}
		`;
		button.addEventListener('click', () => {
			this.export();
		});
		wrapper.appendChild(button);
		layoutCell.appendChild(wrapper);
		return this;
	}

	export() {
		Modal.confirm(
			this.container,
			{
				title: `${this.t('exportDataTitle')}`,
				onConfirm: () => ExcelExporter.export(
					this.getExportData(),
					this.element.id.replace('table', '') + '.export-data'
				),
				actionTextKey: 'continue',
				icon: 'bi bi-info-circle text-primary',
				message: this.t('exportDataDescription')
			}
		)
	}

	getExportData() {
		const api = this.dataTableInstance;
		const columnIndexes = api.columns().indexes().toArray().filter(index => {
			const header = api.column(index).header();
			const title = header
					.querySelector('.dt-column-title')
					?.textContent
					?.trim() || header.textContent.trim();
			const isCheckbox = header.classList.contains('dt-checkbox-column');
			const isActions = (
					header.classList.contains('dt-actions-column') ||
					/^(acciones|actions)$/i.test(title)
			);
			return !isCheckbox && !isActions;
    });
		const headers = columnIndexes.map(index => {
			const header = api.column(index).header();
			return (
				header.querySelector('.dt-column-title')?.textContent ||
				header.textContent
			).trim();
    });
		const rowIndexes = api
			.rows({
				search: 'applied',
				order: 'applied'
			})
			.indexes()
			.toArray();
		const rows = rowIndexes.map(rowIndex => {
			return columnIndexes.map(columnIndex => {
				const value = api
					.cell(rowIndex, columnIndex)
					.render('display');
				if (value === null || value === undefined) {
					return '';
				}
				if (typeof value !== 'string') {
					return value;
				}
				const element = document.createElement('div');
				element.innerHTML = value
					.replace(/<br\s*\/?>/gi, '\n');
				return element.textContent.trim();
			});
    });
    return [headers, ...rows];
	}

	initTooltips() {
		const container = this.dataTableInstance
			?.table()
			.container();
		if (!container) return this;
		container.querySelectorAll('[data-bs-toggle="tooltip"]')
			.forEach(element => {
				bootstrap.Tooltip.getOrCreateInstance(element);
			});
		container.querySelectorAll('.dt-column-title').forEach(element => {
			const text = element.textContent.trim();
			if (!text) return;
			const isTruncated = element.scrollWidth > element.clientWidth;
			if (!isTruncated) return;
			element.setAttribute('data-bs-toggle', 'tooltip');
			element.setAttribute('data-bs-placement', 'top');
			element.setAttribute('title', text);
			bootstrap.Tooltip.getOrCreateInstance(element);
    });
		return this;
	}

	/** @type {ImportAttributes('../Models/RenderModel.js').RenderModel[]} [renderOptions] */
	static actionsDataTable(container, renderOptions) {
		const containerElement = new Component(container, 'div', 'table-actions')
			.append(renderOptions.map(option => {
				const anchor = new Component(container, 'a', option.className)
					.append(new Icon(container, option.icon))
				if(option.onclick) {
					anchor.attr('onclick', `${option.onclick}(event, ${option.value})`);
				}
				Object.keys(option.dataset)
					.forEach(key => anchor.element.dataset = option.dataset[key]);
				return anchor;
			}));
		return containerElement.element.innerHTML;
	}
}
