export default class StatisticsService {
	static mean(values) { return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null; }
	static median(values) {
		if (!values.length) return null;
		const sorted = [...values].sort((a, b) => a - b), middle = Math.floor(sorted.length / 2);
		return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
	}
	static summarize(values) {
		if (!values.length) return { count: 0, average: null, median: null, min: null, max: null, stdDev: null };
		const average = this.mean(values), variance = this.mean(values.map(value => (value - average) ** 2));
		return { count: values.length, average, median: this.median(values), min: Math.min(...values), max: Math.max(...values), stdDev: Math.sqrt(variance) };
	}
	static groupByPeriod(records, period, valueKey) {
		const buckets = new Map();
		for (const record of records) {
			const date = new Date(`${record.date}T00:00:00`);
			if (Number.isNaN(date.getTime())) continue;
			let key = record.date;
			if (period === "week") {
				const day = (date.getDay() + 6) % 7;
				date.setDate(date.getDate() - day);
				key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
			} else if (period === "month") key = record.date.slice(0, 7);
			if (!buckets.has(key)) buckets.set(key, []);
			buckets.get(key).push(Number(record[valueKey]));
		}
		return [...buckets].sort(([a], [b]) => a.localeCompare(b)).map(([periodStart, values]) => ({ periodStart, ...this.summarize(values) }));
	}
	static compare(values, previousValues) {
		const current = this.summarize(values), previous = this.summarize(previousValues);
		return { current, previous, difference: current.average == null || previous.average == null ? null : current.average - previous.average };
	}
	static glucoseResult(measurement, goals) {
		const validOnDate = item => item.active !== false && (!item.effectiveFrom || item.effectiveFrom <= measurement.date);
		const linkedGoal = goals.find(item => item.id === measurement.goalId && (!item.effectiveFrom || item.effectiveFrom <= measurement.date));
		const goal = measurement.goalSnapshot ?? linkedGoal ?? goals.filter(item => item.type === measurement.type && validOnDate(item)).sort((a, b) => String(b.effectiveFrom ?? "").localeCompare(String(a.effectiveFrom ?? "")))[0];
		if (!goal) return { status: "none", label: "Sin meta" };
		const min = Number(measurement.goalSnapshot?.min ?? goal.min), max = Number(measurement.goalSnapshot?.max ?? goal.max);
		if (measurement.value < min) return { status: "low", label: "Por debajo" };
		if (measurement.value > max) return { status: "high", label: "Por encima" };
		return { status: "in-range", label: "En meta" };
	}
	static bloodPressureResult(measurement, goals) {
		const validOnDate = item => item.active !== false && (!item.effectiveFrom || item.effectiveFrom <= measurement.date);
		const linkedGoal = goals.find(item => item.id === measurement.goalId && (!item.effectiveFrom || item.effectiveFrom <= measurement.date));
		const goal = measurement.goalSnapshot ?? linkedGoal ?? goals.filter(validOnDate).sort((a, b) => String(b.effectiveFrom ?? "").localeCompare(String(a.effectiveFrom ?? "")))[0];
		if (!goal) return { status: "none", label: "Sin meta" };
		const snapshot = measurement.goalSnapshot ?? goal;
		const inRange = measurement.systolic >= snapshot.systolicMin && measurement.systolic <= snapshot.systolicMax
			&& measurement.diastolic >= snapshot.diastolicMin && measurement.diastolic <= snapshot.diastolicMax
			&& measurement.pulse >= snapshot.pulseMin && measurement.pulse <= snapshot.pulseMax;
		return inRange ? { status: "in-range", label: "En meta" } : { status: "out", label: "Fuera de meta" };
	}
	static compliance(results) {
		const eligible = results.filter(item => item.status !== "none");
		return { total: results.length, withoutGoal: results.length - eligible.length, compliant: eligible.filter(item => item.status === "in-range").length,
			percent: eligible.length ? Math.round(eligible.filter(item => item.status === "in-range").length / eligible.length * 100) : null };
	}
}
