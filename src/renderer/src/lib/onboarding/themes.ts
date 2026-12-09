import type { CustomTheme } from "$shared/ipc/channels";

const BUILT_IN_THEMES = [
	{ value: "default", label: "SlimeTora" },
	{ value: "v1", label: "SlimeTora v1 (legacy)" },
	{ value: "forest", label: "Forest" },
	{ value: "trans", label: "Trans Pride" },
	{ value: "asexual", label: "Asexual Pride" },
	{ value: "nonbinary", label: "Nonbinary Pride" },
	{ value: "oled", label: "OLED" },
];

export function themeOptions(customThemes: CustomTheme[]): { value: string; label: string }[] {
	return [...BUILT_IN_THEMES, ...customThemes.map(({ id, name }) => ({ value: id, label: name }))];
}
