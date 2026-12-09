import { connection } from "#lib/store/settings";
import type { ConnectionMode } from "#lib/types/connection";
import type { TrackerModel } from "#lib/types/tracker";
import { derived, writable } from "svelte/store";

export interface OnboardingContext {
	models: TrackerModel[];
	modes: ConnectionMode[];
}

export interface OnboardingStep {
	path: string;
	applies: (context: OnboardingContext) => boolean;
}

const STEPS: OnboardingStep[] = [
	{ path: "/onboarding/setup/appearance", applies: () => true },
	{ path: "/onboarding/setup/models", applies: () => true },
];

export const autoDetectRequested = writable(false);

export const onboardingContext = derived(connection, ($connection): OnboardingContext => ({
	models: $connection.models,
	modes: $connection.modes as ConnectionMode[],
}));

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
