<script lang="ts">
	import { goto } from "$app/navigation";
	import { onMount } from "svelte";
	import { get } from "svelte/store";
	import Icon from "@iconify/svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import { t } from "#lib/lang/index";
	import { error } from "#lib/log/index";
	import { isOn } from "#lib/store/index";
	import { sessionState } from "#lib/backend/state";
	import { completeFirstRun, program } from "#lib/store/settings";
	import { GITHUB_URL } from "#lib/util/consts";

	async function done() {
		try {
			await completeFirstRun();
		} catch (err) {
			error(["onboarding"], `Failed to save initial settings: ${String(err)}`);
		}
		await goto("/");
	}

	onMount(() => {
		if (get(program).autoStart && get(isOn) === false && get(sessionState).status === "off") isOn.set(true);
	});
</script>

<Slide
	title={$t("onboarding.steps.slimevr.title")}
	body={["onboarding.steps.slimevr.body", "onboarding.steps.slimevr.body_later"]}
	back="/onboarding/setup/program"
	finish
	onNext={done}
>
	<div class="flex flex-col gap-4">
		<a
			href={`${GITHUB_URL}/wiki`}
			target="_blank"
			rel="noopener noreferrer"
			class="mx-auto flex w-fit items-center justify-center gap-2 rounded-md bg-quaternary px-4 py-2 text-sm transition-colors hover:bg-tertiary"
		>
			<Icon icon="ri:external-link-line" width={18} />
			{$t("onboarding.steps.slimevr.docs")}
		</a>
	</div>
</Slide>
