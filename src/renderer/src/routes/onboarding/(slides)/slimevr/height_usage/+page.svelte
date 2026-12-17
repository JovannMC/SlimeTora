<script lang="ts">
	import Hint from "#lib/components/onboarding/Hint.svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Image from "#lib/components/onboarding/Image.svelte";
	import { t } from "#lib/lang/index.ts";
</script>

<Slide title="onboarding.steps.slimevr.height_usage.title" body={["onboarding.steps.slimevr.height_usage.body"]}>
	<div class="flex flex-col gap-6">
		<Hint type="info" className="w-fit mx-auto max-w-full">
			<p class="text-sm">{$t("onboarding.steps.slimevr.hint")}</p>
		</Hint>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<Image
				src="/onboarding/slimevr_height_usage.avif"
				alt={$t("onboarding.steps.slimevr.height_usage.images.1")}
			/>
			<Image
				src="/onboarding/slimevr_height_usage_2.avif"
				alt={$t("onboarding.steps.slimevr.height_usage.images.2")}
			/>
		</div>
	</div>
</Slide>
