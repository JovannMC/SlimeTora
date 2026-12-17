<script lang="ts">
	import { goto } from "$app/navigation";
	import { onMount } from "svelte";
	import { get } from "svelte/store";
	import Icon from "@iconify/svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import { t } from "#lib/lang/index";
	import { error, info } from "#lib/log/index";
	import { isOn } from "#lib/store/index";
	import { sessionState } from "#lib/backend/state";
	import { completeFirstRun, program } from "#lib/store/settings";
	import { DISCORD_URL, GITHUB_URL } from "#lib/util/consts";
	import { startInterpreting } from "#lib/backend/index.ts";

	async function done() {
		try {
			await completeFirstRun();
		} catch (err) {
			error(["onboarding"], `Failed to save initial settings: ${String(err)}`);
		}
		await goto("/");
	}

	onMount(async () => {
		if (get(program).autoStart && get(isOn) === false && get(sessionState).status === "off") {
			try {
				isOn.set(true);
				const started = await startInterpreting();
				if (started === true) info(["onboarding", "finish"], "Started tracking session for onboarding");
			} catch (err) {
				isOn.set(false);
				error(["onboarding", "finish"], `Failed to start tracking: ${String(err)}`);
			}
		}
	});
</script>

<Slide
	title="onboarding.steps.finish.title"
	body={[
		"onboarding.steps.finish.body",
		"onboarding.steps.finish.body_2",
		"onboarding.steps.finish.body_3",
		"onboarding.steps.finish.body_4",
	]}
	finish
	onNext={done}
>
	<div class="flex flex-row flex-wrap justify-center gap-4">
		{@render Link(DISCORD_URL, "onboarding.steps.finish.discord_slimetora")}
		{@render Link("https://discord.gg/slimevr", "onboarding.steps.finish.discord_slimevr")}
		{@render Link(`${GITHUB_URL}/wiki`, "onboarding.steps.finish.docs")}
	</div>
</Slide>

{#snippet Link(link: string, text: string)}
	<a
		href={link}
		target="_blank"
		rel="noopener noreferrer"
		class="flex w-fit items-center justify-center gap-2 rounded-md bg-quaternary px-4 py-2 text-sm transition-colors hover:bg-tertiary"
	>
		<Icon icon="ri:external-link-line" width={18} />
		{$t(text)}
	</a>
{/snippet}
