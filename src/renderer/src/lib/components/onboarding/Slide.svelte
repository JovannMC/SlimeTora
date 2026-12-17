<script lang="ts">
	import Icon from "@iconify/svelte";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import type { Snippet } from "svelte";
	import Button from "#lib/components/settings/Button.svelte";
	import { t } from "#lib/lang/index";
	import { sanitize } from "#lib/util/sanitize";
	import { OverlayScrollbars } from "overlayscrollbars";
	import { scrollbarOptions } from "#lib/util/scrollbars";
	import clsx from "clsx";
	import { isLastStep, nextStepPath, onboardingContext, previousStepPath } from "#lib/onboarding/steps";
	import Hint from "./Hint.svelte";

	type Props = {
		title: string;
		body?: string[];
		warning?: string;
		wide?: boolean;
		finish?: boolean;
		nextLabel?: string;
		nextDisabled?: boolean;
		onNext?: () => void | Promise<void>;
		children?: Snippet;
	};

	let {
		title,
		body = [],
		warning,
		wide = false,
		finish = false,
		nextLabel,
		nextDisabled = false,
		onNext,
		children,
	}: Props = $props();

	const path = $derived(page.url.pathname.replace(/\/+$/, ""));
	const back = $derived(previousStepPath(path, $onboardingContext));
	const next = $derived(nextStepPath(path, $onboardingContext));
	const lastStep = $derived(finish || isLastStep(path, $onboardingContext));

	let scroller = $state<HTMLDivElement>();

	$effect(() => {
		if (!scroller) return;
		const scrollbars = OverlayScrollbars(scroller, scrollbarOptions);
		return () => scrollbars?.destroy();
	});
</script>

<div class="flex h-full flex-col">
	<div class="min-h-0 flex-1 overflow-y-auto" bind:this={scroller}>
		<div
			class={clsx("mx-auto flex w-full flex-col items-center gap-6 px-6 pt-16 pb-12 text-center", {
				"max-w-5xl": wide,
				"max-w-184": !wide,
			})}
		>
			<h1 class="text-4xl sm:text-[40px]">{$t(title)}</h1>
			{#each body as paragraph}
				<p class="text-text-alt">{@html sanitize($t(paragraph))}</p>
			{/each}
			{#if warning}
				<Hint type="warning" className="w-fit max-w-full">
					<p class="text-sm">{$t(warning)}</p>
				</Hint>
			{/if}
			<div class="w-full text-left">
				{#if children}
					{@render children()}
				{/if}
			</div>
		</div>
	</div>

	<div class="h-24 shrink-0 border-t border-quaternary bg-panel px-8 py-6">
		<div class="mx-auto flex max-w-184 items-center justify-center gap-4">
			<div class="max-w-50 min-w-0 flex-1">
				<Button
					type="onboarding"
					label={$t("onboarding.back")}
					background="quaternary"
					onClick={() => void goto(back ?? "/onboarding")}
				/>
			</div>
			<div class="max-w-50 min-w-0 flex-1">
				<Button
					type="onboarding"
					label={$t(lastStep ? "onboarding.done" : (nextLabel ?? "onboarding.next"))}
					background={lastStep ? "secondary" : "primary"}
					disabled={nextDisabled}
					onClick={() => {
						if (onNext) void onNext();
						else if (next) void goto(next);
						else void goto("/");
					}}
				/>
			</div>
		</div>
	</div>
</div>
