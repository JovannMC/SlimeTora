<script lang="ts">
	import { goto } from "$app/navigation";
	import { get } from "svelte/store";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Select from "#lib/components/settings/Select.svelte";
	import { changeLocale, locale, locales, t } from "#lib/lang/index";
	import { error } from "#lib/log/index";
	import { nextStepPath, onboardingContext } from "#lib/onboarding/steps";
	import { themeOptions } from "#lib/onboarding/themes";
	import { completeFirstRun, customThemes, program } from "#lib/store/settings";

	const themes = $derived(themeOptions($customThemes));
	const next = $derived(nextStepPath("/onboarding/setup/appearance", $onboardingContext));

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
	title={$t("onboarding.steps.appearance.title")}
	body={["onboarding.steps.appearance.body"]}
	back="/onboarding"
	onNext={advance}
>
	<div class="flex flex-col gap-4">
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
</Slide>
