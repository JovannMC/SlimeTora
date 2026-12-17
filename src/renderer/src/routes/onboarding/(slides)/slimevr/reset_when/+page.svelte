<script lang="ts">
	import Hint from "#lib/components/onboarding/Hint.svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Image from "#lib/components/onboarding/Image.svelte";
	import { t } from "#lib/lang/index.ts";
</script>

<Slide
	title="onboarding.steps.slimevr.reset_when.title"
	body={[
		"onboarding.steps.slimevr.reset_when.body",
		"onboarding.steps.slimevr.reset_when.body_yaw",
		"onboarding.steps.slimevr.reset_when.body_full",
		"onboarding.steps.slimevr.reset_when.body_mounting",
	]}
/>
