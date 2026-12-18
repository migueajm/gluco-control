export default class LayoutRegistry {
	static layouts = new Map();
	static register(
		name,
		layout
	){
		LayoutRegistry.layouts.set(
			name,
			layout
		);
	}
	static get(name){
		return LayoutRegistry.layouts.get(
			name
		);
	}
	static has(name){
		return LayoutRegistry.layouts.has(
			name
		);
	}
	static clear(){
		LayoutRegistry.layouts.clear();
	}
}