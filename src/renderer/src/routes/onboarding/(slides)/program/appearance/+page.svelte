<script lang="ts">
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Select from "#lib/components/settings/Select.svelte";
	import { changeLocale, locale, locales, t } from "#lib/lang/index";
	import { themeOptions } from "#lib/onboarding/themes";
	import { customThemes, program } from "#lib/store/settings";

	const themes = $derived(themeOptions($customThemes));
</script>

<Slide title="onboarding.steps.appearance.title" body={["onboarding.steps.appearance.body"]}>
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
