<script lang="ts">
	import Icon from "@iconify/svelte";
	import clsx from "clsx";
	import type { SessionState } from "$shared/backend/contract";

	type Props = {
		status: SessionState["status"];
		statusLabel: string;
		countLabel: string;
		onToggle: () => void;
		className: string;
		hideBg?: boolean;
		busy?: boolean;
		disabled?: boolean;
		restart?: boolean;
		compact?: boolean;
		errorMessage?: string;
		errorDetails?: string;
		errorHint?: string;
	};

	let {
		status,
		statusLabel,
		countLabel,
		onToggle,
		className,
		hideBg = false,
		busy = false,
		disabled = false,
		restart = false,
		compact = false,
		errorMessage,
		errorDetails,
		errorHint,
	}: Props = $props();
</script>

<div class={clsx("tracking-status relative isolate flex items-center", className, { compact })}>
	<div class={clsx("status-bg", { off: status !== "on", hidden: hideBg })}></div>
	<button
		class={clsx("power-button hoverable", { connected: status === "on", busy, errored: status === "error" })}
		aria-label={statusLabel}
		{disabled}
		onclick={onToggle}
	>
		{#if restart}
			<Icon class="text-white" icon="ri:restart-line" width={compact ? 32 : 40} />
		{:else}
			<Icon class="text-white" icon="ri:shut-down-line" width={compact ? 32 : 40} />
		{/if}
	</button>

	<div class="flex min-w-0 flex-col gap-1">
		<p class="status-label font-heading text-2xl">{statusLabel}</p>
		<p class="count-label font-heading text-lg text-text-alt">{countLabel}</p>
		{#if errorMessage}
			<p class="text-sm text-red-300" role="alert">{errorMessage}</p>
		{/if}
		{#if errorDetails}
			<p class="font-mono text-xs text-text-alt">{errorDetails}</p>
		{/if}
		{#if errorHint}
			<p class="text-sm text-text-alt">{errorHint}</p>
		{/if}
	</div>
</div>

<style>
	@reference "../../../app.css";

	.status-bg {
		@apply absolute inset-0 -z-10;
		background: var(--status-glow);
		opacity: 0.5;
		mask-image: linear-gradient(to bottom, black 40%, transparent 100%);
		transition: filter 0.3s;
	}

	.status-bg.off {
		filter: brightness(0.4);
	}

	.tracking-status.compact .power-button {
		@apply h-16 w-16;
	}

	.tracking-status.compact .status-label {
		@apply text-xl;
	}

	.tracking-status.compact .count-label {
		@apply text-base;
	}

	.power-button {
		@apply relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full shadow-lg hover:bg-secondary/24 active:bg-secondary/12;
		background: var(--slimetora-gradient-alt);
	}

	.power-button.connected {
		z-index: 0;
		background: var(--slimetora-gradient);
	}

	.power-button.connected::before {
		background: rgba(0, 0, 0, 0.2);
	}

	.power-button.busy {
		opacity: 0.7;
	}

	.power-button.errored {
		box-shadow: 0 0 0 2px rgba(240, 93, 56, 0.7);
		cursor: pointer;
	}

	.power-button::before {
		@apply absolute inset-0 z-[-1] rounded-full p-1;
		content: "";
		background: var(--slimetora-gradient);
		mask:
			linear-gradient(#fff 0 0) content-box,
			linear-gradient(#fff 0 0);
		mask-composite: exclude;
	}
</style>
