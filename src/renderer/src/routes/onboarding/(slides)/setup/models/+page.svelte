<script lang="ts">
	import { goto } from "$app/navigation";
	import { get } from "svelte/store";
	import ChoiceCards from "#lib/components/onboarding/ChoiceCards.svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import { t } from "#lib/lang/index";
	import { error } from "#lib/log/index";
	import { autoDetectRequested, nextStepPath, onboardingContext } from "#lib/onboarding/steps";
	import { completeFirstRun, connection } from "#lib/store/settings";
	import { TrackerModel } from "#lib/types/tracker";

	type Choice = TrackerModel | "unsure";
	const ALL_MODELS = [TrackerModel.Wireless, TrackerModel.Wired];

	const choices = [
		{ value: TrackerModel.Wireless, label: "onboarding.steps.models.wireless", icon: "ri:signal-tower-line" },
		{ value: TrackerModel.Wired, label: "onboarding.steps.models.wired", icon: "ri:usb-line" },
		{ value: "unsure" as const, label: "onboarding.steps.models.unsure", icon: "ri:question-line" },
	] satisfies { value: Choice; label: string; icon: string }[];

	let unsure = $state(false);

	const next = $derived(nextStepPath("/onboarding/setup/models", $onboardingContext));
	const selected = $derived<Choice[]>(unsure ? [...ALL_MODELS, "unsure"] : $connection.models);

	function toggle(value: Choice) {
		if (value === "unsure") {
			unsure = !unsure;
			autoDetectRequested.set(unsure);
			connection.update((settings) => ({ ...settings, models: unsure ? [...ALL_MODELS] : [] }));
			return;
		}

		unsure = false;
		autoDetectRequested.set(false);
		connection.update((settings) => ({
			...settings,
			models: ALL_MODELS.filter((model) =>
				model === value ? !settings.models.includes(model) : settings.models.includes(model),
			),
		}));
	}

	async function advance() {
		if (next) return goto(next);

		try {
			await completeFirstRun();
		} catch (err) {
			error(["onboarding"], `Failed to save initial settings: ${err}`);
		}
		await goto("/");
	}
</script>

<Slide
	title={$t("onboarding.steps.models.title")}
	body={["onboarding.steps.models.body"]}
	back="/onboarding/setup/appearance"
	finish={!next}
	nextDisabled={$connection.models.length === 0}
	onNext={advance}
>
	<ChoiceCards {choices} {selected} multiple onChange={toggle} />
</Slide>
