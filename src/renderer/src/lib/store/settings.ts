import { load, storeMeta, type Store } from "#lib/api/store";
import { error, info } from "#lib/log/index";
import type { CustomTheme } from "$shared/ipc/channels";
import { settingsSchema, type AppSettings } from "$shared/settings-schema";
import { derived, get, writable } from "svelte/store";

export type LoggingMode = AppSettings["advanced"]["loggingMode"];
export type ProgramSettings = AppSettings["program"];
export type ConnectionSettings = AppSettings["connection"];
export type TrackerSettings = AppSettings["tracker"];
export type AdvancedSettings = AppSettings["advanced"];
type SavedSettings = AppSettings;

export type SettingsFileError = { kind: "load" | "save" | "normalized"; detail: string; id: number };

const defaultSettings = settingsSchema.parse({});

export const program = writable<ProgramSettings>(defaultSettings.program);
export const connection = writable<ConnectionSettings>(defaultSettings.connection);
export const tracker = writable<TrackerSettings>(defaultSettings.tracker);
export const advanced = writable<AdvancedSettings>(defaultSettings.advanced);

export const restartRequired = writable(false);
export const firstRun = writable(false);
export const settingsFileErrors = writable<SettingsFileError[]>([]);
export const customThemes = writable<CustomTheme[]>([]);

let config: Store | undefined;
let hydrationComplete = false;
let writing = false;
let pendingSettings: SavedSettings | undefined;
let errorSequence = 0;
let latestSaveError = "";
let previousSettings: SavedSettings | undefined;
let settingsChangeTimer: ReturnType<typeof setTimeout> | undefined;
const pendingSettingChanges = new Map<string, { before: unknown; after: unknown }>();

type SettingChange = { path: string; before: unknown; after: unknown };

function changedSettingValues(before: unknown, after: unknown, parent = ""): SettingChange[] {
	if (JSON.stringify(before) === JSON.stringify(after)) return [];
	if (
		typeof before !== "object" ||
		before === null ||
		Array.isArray(before) ||
		typeof after !== "object" ||
		after === null ||
		Array.isArray(after)
	) {
		return parent ? [{ path: parent, before, after }] : [];
	}

	const changes: SettingChange[] = [];
	for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
		changes.push(
			...changedSettingValues(
				(before as Record<string, unknown>)[key],
				(after as Record<string, unknown>)[key],
				parent ? `${parent}.${key}` : key,
			),
		);
	}
	return changes;
}

function formatSettingValue(value: unknown): string {
	if (value === undefined) return "unset";
	return JSON.stringify(value) ?? String(value);
}

function logSettingChanges(changes: SettingChange[]): void {
	for (const change of changes) {
		const previous = pendingSettingChanges.get(change.path);
		pendingSettingChanges.set(change.path, {
			before: previous ? previous.before : change.before,
			after: change.after,
		});
	}
	if (settingsChangeTimer) clearTimeout(settingsChangeTimer);

	settingsChangeTimer = setTimeout(() => {
		const changed = [...pendingSettingChanges.entries()].sort(([left], [right]) => left.localeCompare(right));
		pendingSettingChanges.clear();
		settingsChangeTimer = undefined;

		const themeChange = changed.find(([path]) => path === "program.theme");
		if (themeChange && JSON.stringify(themeChange[1].before) !== JSON.stringify(themeChange[1].after)) {
			info(
				["settings", "theme"],
				`Theme changed from ${formatSettingValue(themeChange[1].before)} to ${formatSettingValue(themeChange[1].after)}`,
			);
		}

		const otherChanges = changed
			.filter(
				([path, change]) =>
					path !== "program.theme" && JSON.stringify(change.before) !== JSON.stringify(change.after),
			)
			.map(
				([path, change]) =>
					`${path}: ${formatSettingValue(change.before)} -> ${formatSettingValue(change.after)}`,
			);
		if (otherChanges.length > 0) info(["settings", "changed"], `Updated settings: ${otherChanges.join(", ")}`);
	}, 300);
}

function currentSettings(): SavedSettings {
	return {
		program: get(program),
		connection: get(connection),
		tracker: get(tracker),
		advanced: get(advanced),
	};
}

function normalizeSettings(value: unknown): SavedSettings {
	return settingsSchema.parse(value);
}

function reportFileError(kind: SettingsFileError["kind"], detail: string): void {
	if (kind === "save" && detail === latestSaveError) return;
	if (kind === "save") latestSaveError = detail;
	if (kind === "normalized") info(["store", "settings"], `Settings were normalised, original kept at ${detail}`);
	else error(["store", "settings"], `Failed to ${kind} settings: ${detail}`);
	settingsFileErrors.update((items) => [...items.slice(-3), { kind, detail, id: ++errorSequence }]);
}

const RETRY_BASE_DELAY_MS = 1000;
const RETRY_MAX_DELAY_MS = 5000;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let consecutiveFailures = 0;
function scheduleSave(settings: SavedSettings): void {
	if (!config || get(firstRun)) return;
	pendingSettings = settings;
	if (writing || retryTimer !== undefined) return;
	void drainSaveQueue();
}

async function drainSaveQueue(): Promise<void> {
	if (writing || !config) return;
	writing = true;
	try {
		while (pendingSettings && config) {
			const latest = pendingSettings;
			pendingSettings = undefined;
			await config.set("settings", latest);
			latestSaveError = "";
			consecutiveFailures = 0;
		}
	} catch (err) {
		reportFileError("save", String(err));
		consecutiveFailures++;
		const delay = Math.min(RETRY_BASE_DELAY_MS * 2 ** (consecutiveFailures - 1), RETRY_MAX_DELAY_MS);
		info(["store", "settings"], `Retrying settings save in ${delay}ms (attempt ${consecutiveFailures})`);
		retryTimer = setTimeout(() => {
			retryTimer = undefined;
			if (pendingSettings) void drainSaveQueue();
		}, delay);
	} finally {
		writing = false;
	}
}

export const settingsLoaded = (async () => {
	try {
		config = await load("settings.json");
		const loaded = await config.get<unknown>("settings");
		const backup = storeMeta.get("settings.json")?.normalizedSettingsBackup;
		if (backup) reportFileError("normalized", backup);
		firstRun.set(loaded === undefined);
		if (loaded !== undefined) {
			const normalized = normalizeSettings(loaded);
			program.set(normalized.program);
			connection.set(normalized.connection);
			tracker.set(normalized.tracker);
			advanced.set(normalized.advanced);
		}
		info(["store", "settings"], "Loaded settings from settings.json");
	} catch (err) {
		firstRun.set(Boolean(config));
		reportFileError("load", String(err));
	} finally {
		hydrationComplete = true;
	}

	if (config && !get(firstRun)) scheduleSave(currentSettings());
})();

export async function completeFirstRun(): Promise<void> {
	await settingsLoaded;
	if (!config) return;
	if (!get(firstRun)) {
		scheduleSave(currentSettings());
		return;
	}

	try {
		const initialSettings = currentSettings();
		await config.set("settings", initialSettings);
		firstRun.set(false);
		info(["settings"], "Initial settings configured");
		info(["settings", "theme"], `Initial theme selected: ${initialSettings.program.theme}`);
		scheduleSave(currentSettings());
	} catch (err) {
		reportFileError("save", String(err));
		throw err;
	}
}

derived([program, connection, tracker, advanced], ([$program, $connection, $tracker, $advanced]): SavedSettings => ({
	program: $program,
	connection: $connection,
	tracker: $tracker,
	advanced: $advanced,
})).subscribe((settings) => {
	if (!hydrationComplete || get(firstRun)) {
		previousSettings = structuredClone(settings);
		return;
	}
	if (previousSettings) {
		const changed = changedSettingValues(previousSettings, settings);
		if (changed.length > 0) logSettingChanges(changed);
	}
	previousSettings = structuredClone(settings);
	scheduleSave(settings);
});
