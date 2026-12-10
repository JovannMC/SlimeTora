<script lang="ts">
	import ChoiceCards from "#lib/components/onboarding/ChoiceCards.svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import { t } from "#lib/lang/index";
	import { warn } from "#lib/log/index";
	import { modesForModels, nextStepPath, onboardingContext } from "#lib/onboarding/steps";
	import { markRestartRequired } from "#lib/onboarding/session";
	import { connection } from "#lib/store/settings";
	import { ConnectionMode } from "#lib/types/connection";
	import type { Capabilities } from "$shared/ipc/channels";
	import { onMount } from "svelte";

	const MODES = [
		{
			value: ConnectionMode.Serial,
			label: "onboarding.steps.connect.serial",
			description: "onboarding.steps.connect.serial_description",
			icon: "ri:usb-line",
			capability: "serial",
		},
		{
			value: ConnectionMode.BLE,
			label: "onboarding.steps.connect.bluetooth",
			description: "onboarding.steps.connect.bluetooth_description",
			icon: "ri:bluetooth-line",
			capability: "bluetooth-le",
		},
	] satisfies {
		value: ConnectionMode;
		label: string;
		description: string;
		icon: string;
		capability: keyof Capabilities;
	}[];

	let capabilities: Capabilities | undefined = $state();
	const ordering = modesForModels($connection.models);
	const next = $derived(nextStepPath("/onboarding/setup/connect", $onboardingContext));

	const choices = $derived(
		MODES.filter((mode) => ordering.includes(mode.value)).map((mode) => {
			const capability = capabilities?.[mode.capability];
			return {
				...mode,
				status: capability
					? {
							label: capability.available
								? "settings.connection.available"
								: `settings.connection.unavailable.${capability.reason ?? "binding-failed"}`,
							available: capability.available,
						}
					: { label: "onboarding.steps.connect.checking", available: false, checking: true },
			};
		}),
	);

	function toggle(value: ConnectionMode) {
		markRestartRequired();
		connection.update((settings) => ({
			...settings,
			modes: ordering.filter((mode) =>
				mode === value ? !settings.modes.includes(mode) : settings.modes.includes(mode),
			),
		}));
	}

	onMount(async () => {
		try {
			capabilities = await window.slimetora?.getCapabilities();
		} catch (err) {
			warn(["onboarding", "connect"], `Could not check transport availability: ${String(err)}`);
		}
	});
</script>

<Slide
	title={$t("onboarding.steps.connect.title")}
	body={["onboarding.steps.connect.body"]}
	warning={$connection.modes.length === 0 ? "onboarding.steps.connect.none_selected" : undefined}
	back="/onboarding/setup/models"
	nextDisabled={$connection.modes.length === 0}
	{next}
>
	<ChoiceCards {choices} selected={$connection.modes as ConnectionMode[]} multiple onChange={toggle} />
</Slide>
