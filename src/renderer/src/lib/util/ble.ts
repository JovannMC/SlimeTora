const modelLabels: Record<string, string> = {
	X2: "HaritoraX 2",
	Wireless: "HaritoraX Wireless",
	Wired: "HaritoraX 1.1b/1.1/1.0",
};

export function bleModelLabel(type: string): string {
	return modelLabels[type] ?? type;
}

export function rssiColor(rssi: number): string {
	if (rssi > -50) return "text-green-400";
	if (rssi > -70) return "text-yellow-400";
	return "text-red-400";
}
