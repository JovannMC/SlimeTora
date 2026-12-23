<script lang="ts">
	import Icon from "@iconify/svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import { t } from "#lib/lang/index";
	import { GITHUB_URL } from "#lib/util/consts";
</script>

<Slide
	title="onboarding.steps.linux.title"
	body={["onboarding.steps.linux.body", "onboarding.steps.linux.commands", "onboarding.steps.linux.body_2"]}
>
	<a
		href={`${GITHUB_URL}/wiki`}
		target="_blank"
		rel="noopener noreferrer"
		class="mx-auto flex w-fit items-center justify-center gap-2 rounded-md bg-quaternary px-4 py-2 text-sm transition-colors hover:bg-tertiary"
	>
		<Icon icon="ri:external-link-line" width={18} />
		{$t("onboarding.steps.linux.wiki")}
	</a>
</Slide>
