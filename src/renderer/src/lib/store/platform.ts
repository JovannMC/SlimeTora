import { getBridge, isBridgeAvailable } from "#lib/api/bridge";
import { error } from "#lib/log/index";
import { solarxrEnabled } from "#lib/store/solarxr";
import type { AppInfo } from "$shared/ipc/channels";
import { writable } from "svelte/store";

export { solarxrEnabled };

export const platform = writable<AppInfo["platform"] | null>(null);

let loading: Promise<void> | undefined;

export function loadPlatform(): Promise<void> {
	if (loading) return loading;

	loading = (async () => {
		try {
			if (!isBridgeAvailable()) {
				loading = undefined;
				return;
			}
			const info = await getBridge().getAppInfo();
			platform.set(info.platform);
			solarxrEnabled.set(info.solarxrEnabled);
		} catch (err) {
			loading = undefined;
			error(["store", "platform"], `Failed to detect platform: ${err}`);
		}
	})();
	return loading;
}
