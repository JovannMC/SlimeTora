<script lang="ts">
	import Icon from "@iconify/svelte";
	import { fade } from "svelte/transition";

	export type TooltipPosition = "up" | "down" | "left" | "right";

	type Props = {
		content: any;
		icon?: string;
		position?: TooltipPosition;
		width?: string;
		children?: any;
		allowShow?: boolean;
	};

	let { content, icon, position = "up", width = "250px", children, allowShow = true }: Props = $props();

	const GAP = 14;
	const VIEWPORT_MARGIN = 8;
	const POSITIONS: TooltipPosition[] = ["up", "down", "left", "right"];

	const tooltipId = $props.id();
	let showTooltip = $state(false);
	let focused = $state(false);
	let hoverable: HTMLElement | undefined = $state();
	let tooltipEl: HTMLElement | undefined = $state();
	let tooltipStyle = $state({ top: 0, left: 0 });
	// svelte-ignore state_referenced_locally - position the preferred position, gets updated if it doesn't fit in viewport
	let placement: TooltipPosition = $state(position);

	function fits(pos: TooltipPosition, trigger: DOMRect, tip: DOMRect) {
		switch (pos) {
			case "up":
				return trigger.top - tip.height - GAP >= VIEWPORT_MARGIN;
			case "down":
				return trigger.bottom + tip.height + GAP <= window.innerHeight - VIEWPORT_MARGIN;
			case "left":
				return trigger.left - tip.width - GAP >= VIEWPORT_MARGIN;
			case "right":
				return trigger.right + tip.width + GAP <= window.innerWidth - VIEWPORT_MARGIN;
		}
	}

	function anchor(pos: TooltipPosition, trigger: DOMRect, tip: DOMRect) {
		const centerX = trigger.left + trigger.width / 2 - tip.width / 2;
		const centerY = trigger.top + trigger.height / 2 - tip.height / 2;
		switch (pos) {
			case "up":
				return { top: trigger.top - tip.height - GAP, left: centerX };
			case "down":
				return { top: trigger.bottom + GAP, left: centerX };
			case "left":
				return { top: centerY, left: trigger.left - tip.width - GAP };
			case "right":
				return { top: centerY, left: trigger.right + GAP };
		}
	}

	function updateTooltipPosition() {
		if (!hoverable || !tooltipEl) return;
		const target = (hoverable.firstElementChild ?? hoverable).getBoundingClientRect();
		const tip = tooltipEl.getBoundingClientRect();

		// use the preferred side if it fits, otherwise the first side that does
		const chosen = fits(position, target, tip)
			? position
			: (POSITIONS.filter((p) => p !== position).find((p) => fits(p, target, tip)) ?? position);

		const { top, left } = anchor(chosen, target, tip);

		// keep the tooltip on screen
		tooltipStyle = {
			top: Math.max(VIEWPORT_MARGIN, Math.min(window.innerHeight - tip.height - VIEWPORT_MARGIN, top)),
			left: Math.max(VIEWPORT_MARGIN, Math.min(window.innerWidth - tip.width - VIEWPORT_MARGIN, left)),
		};
		placement = chosen;
	}

	$effect(() => {
		if (!allowShow) return;
		if (showTooltip || focused) setTimeout(updateTooltipPosition, 0);
	});
</script>

{#if !allowShow}
	{@render children()}
{:else}
	<div
		class="focus-within-visible:outline focus-within-visible:outline-2 focus-within-visible:outline-secondary relative inline-block"
		role="group"
		aria-describedby={showTooltip || focused ? tooltipId : undefined}
		onmouseenter={() => (showTooltip = true)}
		onmouseleave={() => (showTooltip = false)}
		onfocusin={() => (focused = true)}
		onfocusout={(event) => {
			if (!hoverable?.contains(event.relatedTarget as Node | null)) focused = false;
		}}
		bind:this={hoverable}
	>
		{#if icon}
			<button
				type="button"
				aria-label={typeof content === "string" ? content : "More information"}
				class="cursor-help rounded-sm text-text-alt hover:text-text focus-visible:outline focus-visible:outline-secondary"
			>
				<Icon {icon} width={20} />
			</button>
		{:else}
			{@render children()}
		{/if}

		{#if showTooltip || focused}
			<div
				bind:this={tooltipEl}
				id={tooltipId}
				class="fixed z-9999"
				style="top: {tooltipStyle.top}px; left: {tooltipStyle.left}px; width: {width};"
				role="tooltip"
				transition:fade={{ duration: 150 }}
			>
				<div class="relative">
					<div
						class="relative rounded-md border-2 border-secondary/80 bg-quaternary px-3 py-2 text-sm shadow-lg"
						class:tooltip-up={placement === "up"}
						class:tooltip-down={placement === "down"}
						class:tooltip-left={placement === "left"}
						class:tooltip-right={placement === "right"}
					>
						{content}
					</div>
				</div>
			</div>
		{/if}
	</div>
{/if}

<!--
	code partially "stolen" from https://github.com/VERT-sh/VERT
	it's "stolen".. because I wrote it
-->
<style>
	@reference "../../../app.css";

	/* Base arrow styles */
	.tooltip-up::after,
	.tooltip-down::after,
	.tooltip-left::after,
	.tooltip-right::after,
	.tooltip-up::before,
	.tooltip-down::before,
	.tooltip-left::before,
	.tooltip-right::before {
		content: "";
		position: absolute;
		pointer-events: none;
	}

	/* Up tooltip arrows */
	.tooltip-up::before {
		bottom: -10px;
		left: 50%;
		margin-left: -10px;
		border-width: 10px 10px 0;
		border-style: solid;
		@apply border-transparent border-t-secondary/80;
	}

	.tooltip-up::after {
		bottom: -7px;
		left: 50%;
		margin-left: -8px;
		border-width: 8px 8px 0;
		border-style: solid;
		border-color: var(--color-quaternary) transparent transparent transparent;
		@apply border-transparent border-t-quaternary;
	}

	/* Down tooltip arrows */
	.tooltip-down::before {
		top: -10px;
		left: 50%;
		margin-left: -10px;
		border-width: 0 10px 10px;
		border-style: solid;
		@apply border-transparent border-b-secondary/80;
	}

	.tooltip-down::after {
		top: -7px;
		left: 50%;
		margin-left: -8px;
		border-width: 0 8px 8px;
		border-style: solid;
		@apply border-transparent border-b-quaternary;
	}

	/* Left tooltip arrows */
	.tooltip-left::before {
		right: -10px;
		top: 50%;
		margin-top: -10px;
		border-width: 10px 0 10px 10px;
		border-style: solid;
		@apply border-transparent border-l-secondary/80;
	}

	.tooltip-left::after {
		right: -7px;
		top: 50%;
		margin-top: -8px;
		border-width: 8px 0 8px 8px;
		border-style: solid;
		@apply border-transparent border-l-quaternary;
	}

	/* Right tooltip arrows */
	.tooltip-right::before {
		left: -10px;
		top: 50%;
		margin-top: -10px;
		border-width: 10px 10px 10px 0;
		border-style: solid;
		@apply border-transparent border-r-secondary/80;
	}

	.tooltip-right::after {
		left: -7px;
		top: 50%;
		margin-top: -8px;
		border-width: 8px 8px 8px 0;
		border-style: solid;
		@apply border-transparent border-r-quaternary;
	}
</style>
