<script lang="ts">
	import Icon from "@iconify/svelte";
	import type { Snippet } from "svelte";
	import { rssiColor } from "#lib/util/ble";

	let {
		name,
		badge,
		badgeClass = "bg-gray-500",
		rssi,
		bodyPart,
		model,
		endpointId,
		children,
	}: {
		name: string;
		badge?: string;
		badgeClass?: string;
		rssi?: number;
		bodyPart?: string;
		model?: string;
		endpointId?: string;
		children?: Snippet;
	} = $props();
</script>

<div class="flex flex-col gap-1.5 rounded-md bg-tertiary p-2">
	<div class="flex items-center justify-between gap-2">
		<div class="flex min-w-0 items-center gap-1.5">
			<Icon icon="mdi:bluetooth" width={14} class="shrink-0 text-blue-400" />
			<span class="truncate text-xs font-medium text-white">{name}</span>
		</div>
		{#if rssi !== undefined}
			<div class="flex shrink-0 items-center gap-1">
				<Icon icon="mdi:wifi" width={10} class={rssiColor(rssi)} />
				<span class="text-xs">{rssi}</span>
			</div>
		{:else if badge}
			<span class="shrink-0 rounded px-1 py-0.5 text-xs text-white {badgeClass}">{badge}</span>
		{/if}
	</div>

	{#if bodyPart !== undefined || model}
		<div class="flex items-center justify-between gap-2">
			<div class="truncate text-xs">{bodyPart}</div>
			{#if model}
				<span class="shrink-0 rounded bg-blue-400 px-1 py-0.5 text-xs text-white">{model}</span>
			{/if}
		</div>
	{/if}

	{#if endpointId}
		<div class="truncate font-mono text-xs">{endpointId}</div>
	{/if}

	{@render children?.()}
</div>
