import { platform } from "#lib/store/platform";
import { connection } from "#lib/store/settings";
import { ConnectionMode } from "#lib/types/connection";
import type { TrackerModel } from "#lib/types/tracker";
import type { AppInfo } from "$shared/ipc/channels";
import { derived } from "svelte/store";

export interface OnboardingContext {
	models: TrackerModel[];
	modes: ConnectionMode[];
	platform: AppInfo["platform"] | null;
}

export interface OnboardingStep {
	path: string;
	// steps can be skipped from earlier answers, e.g. ports without serial
	applies: (context: OnboardingContext) => boolean;
}

const hasMode = (context: OnboardingContext, mode: ConnectionMode) => context.modes.includes(mode);

const STEPS: OnboardingStep[] = [
	{ path: "/onboarding/program/appearance", applies: () => true },
	{ path: "/onboarding/program/linux", applies: (context) => context.platform === "linux" },
	{ path: "/onboarding/program/models", applies: () => true },
	{ path: "/onboarding/program/connect", applies: () => true },
	{ path: "/onboarding/program/ports", applies: (context) => hasMode(context, ConnectionMode.Serial) },
	{ path: "/onboarding/program/bluetooth", applies: (context) => hasMode(context, ConnectionMode.BLE) },
	{ path: "/onboarding/program/verify", applies: () => true },
	{ path: "/onboarding/program/tracker", applies: () => true },
	{ path: "/onboarding/program/program", applies: () => true },
	{ path: "/onboarding/slimevr/intro", applies: () => true },
	{ path: "/onboarding/slimevr/connect", applies: () => true },
	{ path: "/onboarding/slimevr/assign", applies: () => true },
	{ path: "/onboarding/slimevr/mounting", applies: () => true },
	{ path: "/onboarding/slimevr/height_usage", applies: () => true },
	{ path: "/onboarding/slimevr/reset", applies: () => true },
	{ path: "/onboarding/slimevr/reset_when", applies: () => true },
	{ path: "/onboarding/finish", applies: () => true },
];

export const onboardingContext = derived([connection, platform], ([$connection, $platform]): OnboardingContext => ({
	models: $connection.models,
	modes: $connection.modes as ConnectionMode[],
	platform: $platform,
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

export function previousStepPath(pathname: string, context: OnboardingContext): string | undefined {
	const steps = applicableSteps(context);
	const index = steps.findIndex((step) => step.path === pathname.replace(/\/+$/, ""));
	return index <= 0 ? undefined : steps[index - 1]?.path;
}

export function isLastStep(pathname: string, context: OnboardingContext): boolean {
	const steps = applicableSteps(context);
	const index = steps.findIndex((step) => step.path === pathname.replace(/\/+$/, ""));
	return index >= 0 && index === steps.length - 1;
}
