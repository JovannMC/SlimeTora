<script lang="ts">
	import Icon from "@iconify/svelte";
	import type { Snippet } from "svelte";

	let {
		title,
		action,
		isEmpty = false,
		emptyIcon = "mdi:bluetooth-off",
		emptyText,
		scanning = false,
		children,
	}: {
		title: string;
		action?: Snippet;
		isEmpty?: boolean;
		emptyIcon?: string;
		emptyText?: string;
		scanning?: boolean;
		children?: Snippet;
	} = $props();
</script>

<div class="rounded-lg bg-quaternary p-4">
	<div class="mb-3 flex items-center justify-between gap-2">
		<h3 class="grow text-base font-medium">{title}</h3>
		{#if action}
			<div class="text-sm">
				{@render action()}
			</div>
		{/if}
	</div>

	<div class="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-4">
		{#if isEmpty}
			<div class="col-span-full py-4 text-center text-sm">
				<Icon
					icon={scanning ? "mdi:loading" : emptyIcon}
					width={24}
					class="mx-auto mb-2 {scanning ? 'animate-spin' : 'opacity-50'}"
				/>
				<p>{emptyText}</p>
			</div>
		{:else}
			{@render children?.()}
		{/if}
	</div>
</div>
