<script lang="ts">
	import Hint from "#lib/components/onboarding/Hint.svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Image from "#lib/components/onboarding/Image.svelte";
	import { t } from "#lib/lang/index.ts";
	import { onboardingContext } from "#lib/onboarding/steps";
	import { TrackerModel } from "#lib/types/tracker";

	// ..probably, wireless and x2 aren't separated in the onboarding
	const hasX2 = $derived($onboardingContext.models.includes(TrackerModel.Wireless));
</script>

<Slide
	title="onboarding.steps.slimevr.assign.title"
	body={["onboarding.steps.slimevr.assign.body", ...(hasX2 ? ["onboarding.steps.slimevr.assign.body_x2"] : [])]}
>
	<div class="flex flex-col gap-6">
		<Hint type="info" className="w-fit mx-auto max-w-full">
			<p class="text-sm">{$t("onboarding.steps.slimevr.hint")}</p>
		</Hint>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<Image src="/onboarding/slimevr_assign.avif" alt={$t("onboarding.steps.slimevr.assign.images.1")} />
			<Image src="/onboarding/slimevr_assign_2.avif" alt={$t("onboarding.steps.slimevr.assign.images.2")} />
		</div>
	</div>
</Slide>
