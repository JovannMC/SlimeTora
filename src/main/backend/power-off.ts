import type { PowerOffResult } from "$shared/backend/contract";

export interface PowerOffTarget {
	deviceId: string;
	model: string;
}

export function supportsPowerOff(model: string): boolean {
	return model !== "wired";
}

export function partitionPowerOffTargets(targets: readonly PowerOffTarget[]): {
	powerable: PowerOffTarget[];
	unsupported: PowerOffTarget[];
} {
	const powerable: PowerOffTarget[] = [];
	const unsupported: PowerOffTarget[] = [];

	for (const target of targets) {
		if (supportsPowerOff(target.model)) powerable.push(target);
		else unsupported.push(target);
	}

	return { powerable, unsupported };
}

export function skippedPowerOffResult(deviceId: string): PowerOffResult {
	return { deviceId, success: true, skipped: true };
}
