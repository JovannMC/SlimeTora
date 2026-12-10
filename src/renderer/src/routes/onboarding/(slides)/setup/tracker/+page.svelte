<script lang="ts">
	import { goto } from "$app/navigation";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Select from "#lib/components/settings/Select.svelte";
	import Switch from "#lib/components/settings/Switch.svelte";
	import { t } from "#lib/lang/index";
	import { markRestartRequired } from "#lib/onboarding/session";
	import { nextStepPath, onboardingContext } from "#lib/onboarding/steps";
	import { tracker } from "#lib/store/settings";
	import { connectedTrackers } from "#lib/store/index";
	import { FPSMode, SensorAutoCorrection, SensorMode } from "#lib/types/tracker";

	const CORRECTIONS = [
		{ kind: SensorAutoCorrection.Accel, label: "settings.tracker.sensor_auto_correction.accelerometer" },
		{ kind: SensorAutoCorrection.Gyro, label: "settings.tracker.sensor_auto_correction.gyroscope" },
		{ kind: SensorAutoCorrection.Mag, label: "settings.tracker.sensor_auto_correction.magnetometer" },
	];

	const next = $derived(nextStepPath("/onboarding/setup/tracker", $onboardingContext));

	function setFps(value: string) {
		tracker.update((settings) => ({ ...settings, fps: Number(value) as FPSMode }));
		markRestartRequired();
	}

	function setSensorMode(value: string) {
		tracker.update((settings) => ({ ...settings, mode: Number(value) as SensorMode }));
		markRestartRequired();
	}

	function setCorrection(kind: SensorAutoCorrection, on: boolean) {
		tracker.update((settings) => ({
			...settings,
			dynamicCalibration: CORRECTIONS.map((correction) => correction.kind).filter((value) =>
				value === kind ? on : settings.dynamicCalibration.includes(value),
			),
		}));
		markRestartRequired();
	}
</script>

<Slide
	title={$t("onboarding.steps.tracker.title")}
	body={["onboarding.steps.tracker.body"]}
	back="/onboarding/setup/verify"
	{next}
>
	<div class="flex flex-col gap-5">
		<Select
			label={$t("settings.tracker.fps.name")}
			options={[
				{ value: String(FPSMode.Mode100), label: $t("settings.tracker.fps.100") },
				{ value: String(FPSMode.Mode50), label: $t("settings.tracker.fps.50") },
			]}
			selected={String($tracker.fps)}
			onChange={setFps}
			tooltip={$t("settings.tracker.fps.tooltip")}
			tooltipPosition="left"
			tooltipWidth="280px"
		/>

		<Select
			label={$t("settings.tracker.sensor_mode.name")}
			options={[
				{ value: String(SensorMode.MagDisabled), label: $t("settings.tracker.sensor_mode.2") },
				{ value: String(SensorMode.MagEnabled), label: $t("settings.tracker.sensor_mode.1") },
			]}
			selected={String($tracker.mode)}
			onChange={setSensorMode}
			tooltip={$t("settings.tracker.sensor_mode.tooltip")}
			tooltipPosition="left"
			tooltipWidth="300px"
		/>

		<div class="flex flex-col gap-2">
			<p class="font-medium">{$t("settings.tracker.sensor_auto_correction.name")}</p>
			<div class="flex flex-col gap-3 pl-1">
				{#each CORRECTIONS as { kind, label }}
					<Switch
						label={$t(label)}
						bind:selected={
							() => $tracker.dynamicCalibration.includes(kind), (on) => setCorrection(kind, on)
						}
					/>
				{/each}
			</div>
		</div>
	</div>
</Slide>
