<script lang="ts">
	import ChoiceCards from "#lib/components/onboarding/ChoiceCards.svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import { t } from "#lib/lang/index";
	import { markRestartRequired } from "#lib/onboarding/session";
	import { connection } from "#lib/store/settings";
	import { TrackerModel } from "#lib/types/tracker";

	const choices = [
		{
			value: TrackerModel.Wireless,
			label: "onboarding.steps.models.wireless",
			description: "onboarding.steps.models.wireless_description",
			icon: "ri:signal-tower-line",
		},
		{
			value: TrackerModel.Wired,
			label: "onboarding.steps.models.wired",
			description: "onboarding.steps.models.wired_description",
			icon: "ri:usb-line",
		},
	] satisfies { value: TrackerModel; label: string; description: string; icon: string }[];

	const ordering = choices.map((choice) => choice.value);

	function toggle(value: TrackerModel) {
		markRestartRequired();
		connection.update((settings) => ({
			...settings,
			models: ordering.filter((model) =>
				model === value ? !settings.models.includes(model) : settings.models.includes(model),
			),
		}));
	}
</script>

<Slide
	title="onboarding.steps.models.title"
	body={["onboarding.steps.models.body"]}
	warning={$connection.models.length === 0 ? "onboarding.steps.models.none_selected" : undefined}
	nextDisabled={$connection.models.length === 0}
>
	<ChoiceCards {choices} selected={$connection.models} multiple onChange={toggle} />
</Slide>
