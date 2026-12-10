import { connection } from "#lib/store/settings";
import { ConnectionMode } from "#lib/types/connection";
import type { TrackerModel } from "#lib/types/tracker";
import { derived } from "svelte/store";

export interface OnboardingContext {
	models: TrackerModel[];
	modes: ConnectionMode[];
}

export interface OnboardingStep {
	path: string;
	// steps can be skipped from earlier answers, e.g. ports without serial
	applies: (context: OnboardingContext) => boolean;
}

const hasMode = (context: OnboardingContext, mode: ConnectionMode) => context.modes.includes(mode);

const STEPS: OnboardingStep[] = [
	{ path: "/onboarding/setup/appearance", applies: () => true },
	{ path: "/onboarding/setup/models", applies: () => true },
	{ path: "/onboarding/setup/connect", applies: () => true },
	{ path: "/onboarding/setup/ports", applies: (context) => hasMode(context, ConnectionMode.Serial) },
	{ path: "/onboarding/setup/bluetooth", applies: (context) => hasMode(context, ConnectionMode.BLE) },
	{ path: "/onboarding/setup/verify", applies: () => true },
	{ path: "/onboarding/setup/tracker", applies: () => true },
	{ path: "/onboarding/setup/program", applies: () => true },
	{ path: "/onboarding/setup/slimevr", applies: () => true },
];

export const onboardingContext = derived(connection, ($connection): OnboardingContext => ({
	models: $connection.models,
	modes: $connection.modes as ConnectionMode[],
}));

// both HaritoraX Wireless/2 and the wired trackers can use either transport
export function modesForModels(models: TrackerModel[]): ConnectionMode[] {
	return models.length > 0 ? [ConnectionMode.BLE, ConnectionMode.Serial] : [];
}

export function applicableSteps(context: OnboardingContext): OnboardingStep[] {
	return STEPS.filter((step) => step.applies(context));
}

export function firstStepPath(context: OnboardingContext): string {
	return applicableSteps(context)[0]?.path ?? "/onboarding";
}

export function nextStepPath(pathname: string, context: OnboardingContext): string | undefined {
	const steps = applicableSteps(context);
	const index = steps.findIndex((step) => step.path === pathname.replace(/\/+$/, ""));
	return index < 0 ? undefined : steps[index + 1]?.path;
}
