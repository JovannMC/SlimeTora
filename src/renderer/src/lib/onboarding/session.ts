import { sessionState } from "#lib/backend/state";
import { isOn } from "#lib/store/index";
import { restartRequired } from "#lib/store/settings";
import { get } from "svelte/store";

export function markRestartRequired(): void {
	const status = get(sessionState).status;
	if (get(isOn) && (status === "starting" || status === "on")) restartRequired.set(true);
}
