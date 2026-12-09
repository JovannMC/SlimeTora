<script lang="ts">
	import Icon from "@iconify/svelte";
	import { goto } from "$app/navigation";
	import type { Snippet } from "svelte";
	import Button from "#lib/components/settings/Button.svelte";
	import { t } from "#lib/lang/index";

	type Props = {
		title: string;
		body?: string[];
		warning?: string;
		wide?: boolean;
		back?: string;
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
		back,
		finish = false,
		nextLabel,
		nextDisabled = false,
		onNext,
		children,
	}: Props = $props();
</script>

<div class="flex h-full flex-col">
	<div class="min-h-0 flex-1 overflow-y-auto">
		<div
			class="mx-auto flex w-full flex-col items-center gap-6 px-6 pt-16 pb-12 text-center {wide
				? 'max-w-5xl'
				: 'max-w-184'}"
		>
			<h1 class="text-4xl sm:text-[40px]">{title}</h1>
			{#each body as paragraph}
				<p class="text-text-alt">{$t(paragraph)}</p>
			{/each}
			{#if warning}
				<div
					role="alert"
					class="flex w-fit max-w-full items-start gap-2 rounded-lg border border-secondary/60 bg-secondary/10 px-4 py-2 text-left"
				>
					<Icon icon="ri:error-warning-line" class="mt-0.5 shrink-0 text-secondary" width={20} />
					<p class="text-sm">{$t(warning)}</p>
				</div>
			{/if}
			<div class="w-full text-left">
				{#if children}
					{@render children()}
				{/if}
			</div>
		</div>
	</div>

	<div class="h-24 shrink-0 border-t border-quaternary bg-panel px-8 py-6">
		<div class="mx-auto flex max-w-184 justify-center items-center gap-4">
			<div class="min-w-0 max-w-50 flex-1">
				<Button
					type="onboarding"
					label={$t("onboarding.back")}
					background="quaternary"
					onClick={() => void goto(back ?? "/onboarding")}
				/>
			</div>
			<div class="min-w-0 max-w-50 flex-1">
				<Button
					type="onboarding"
					label={$t(finish ? "onboarding.done" : (nextLabel ?? "onboarding.next"))}
					background={finish ? "secondary" : "primary"}
					disabled={nextDisabled}
					onClick={() => void onNext?.()}
				/>
			</div>
		</div>
	</div>
</div>
