<script lang="ts">
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import { t } from "#lib/lang/index";
	import Button from "#lib/components/settings/Button.svelte";
	import Image from "#lib/components/onboarding/Image.svelte";
	import Hint from "#lib/components/onboarding/Hint.svelte";
</script>

<Slide
	title="onboarding.steps.slimevr.intro.title"
	body={["onboarding.steps.slimevr.intro.body", "onboarding.steps.slimevr.intro.body_2"]}
>
	<div class="flex flex-col gap-6">
		<div class="flex flex-col gap-4 md:flex-row">
			<Button
				label={$t("onboarding.steps.slimevr.intro.steam")}
				icon="ri:external-link-line"
				background="primary"
				onClick={() =>
					window.open("https://store.steampowered.com/app/3245490/SlimeVR/", "_blank", "noopener,noreferrer")}
			/>
			<Button
				label={$t("onboarding.steps.slimevr.intro.direct")}
				icon="ri:external-link-line"
				background="quaternary"
				onClick={() =>
					window.open("https://github.com/SlimeVR/SlimeVR-Server/releases", "_blank", "noopener,noreferrer")}
			/>
		</div>

		<Hint type="info" className="w-fit mx-auto max-w-full">
			<p class="text-sm">{$t("onboarding.steps.slimevr.hint")}</p>
		</Hint>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<Image src="/onboarding/slimevr_intro.avif" alt={$t("onboarding.steps.slimevr.intro.images.1")} />
			<Image src="/onboarding/slimevr_intro_2.avif" alt={$t("onboarding.steps.slimevr.intro.images.2")} />
		</div>
	</div>
</Slide>
