<script lang="ts">
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Checkbox from "#lib/components/settings/Checkbox.svelte";
	import Select from "#lib/components/settings/Select.svelte";
	import { changeLocale, locale, locales, t } from "#lib/lang/index";
	import { nextStepPath, onboardingContext } from "#lib/onboarding/steps";
	import { themeOptions } from "#lib/onboarding/themes.ts";
	import { customThemes, program } from "#lib/store/settings";

	const themes = $derived(themeOptions($customThemes));
	const next = $derived(nextStepPath("/onboarding/setup/program", $onboardingContext));
</script>

<Slide
	title={$t("onboarding.steps.program.title")}
	body={["onboarding.steps.program.body"]}
	back="/onboarding/setup/tracker"
	{next}
>
	<div class="flex flex-col gap-6">
		<div class="grid gap-4 grid-cols-1 md:grid-cols-2">
			<Select
				label={$t("settings.program.appearance.language.name")}
				options={$locales.map((loc) => ({ value: loc, label: loc }))}
				selected={$locale}
				onChange={changeLocale}
				icon="ri:translate"
			/>
			<Select
				label={$t("settings.program.appearance.theme.name")}
				options={themes}
				bind:selected={$program.theme}
				icon="ri:palette-line"
			/>
		</div>

		<div class="flex flex-col gap-3">
			<p class="font-heading text-lg">{$t("settings.program.behavior.name")}</p>
			<Checkbox label={$t("settings.program.behavior.start_connection.name")} bind:checked={$program.autoStart} />
			<Checkbox label={$t("settings.program.behavior.turn_off_trackers.name")} bind:checked={$program.autoOff} />
		</div>

		<div class="flex flex-col gap-3">
			<p class="font-heading text-lg">{$t("settings.program.update_settings.name")}</p>
			<Checkbox label={$t("settings.program.update_settings.app")} bind:checked={$program.checkUpdatesApp} />
			<Checkbox
				label={$t("settings.program.update_settings.language")}
				bind:checked={$program.checkUpdatesLanguage}
			/>
			<Select
				label={$t("settings.program.update_settings.channel.name")}
				options={[
					{ value: "stable", label: $t("settings.program.update_settings.channel.stable") },
					{ value: "beta", label: $t("settings.program.update_settings.channel.beta") },
				]}
				bind:selected={$program.updateChannel}
				tooltip={$t("settings.program.update_settings.channel.tooltip")}
				tooltipPosition="left"
			/>
		</div>
	</div>
</Slide>
