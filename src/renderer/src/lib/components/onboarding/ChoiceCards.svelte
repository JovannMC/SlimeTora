<script lang="ts" generics="T extends string">
	import Icon from "@iconify/svelte";
	import clsx from "clsx";
	import { t } from "#lib/lang/index";

	type Choice = {
		value: T;
		label: string;
		description?: string;
		icon?: string;
		status?: { label: string; available: boolean; checking?: boolean };
		disabled?: boolean;
	};

	let {
		choices,
		selected,
		onChange,
		multiple = false,
		columns = 2,
	}: {
		choices: Choice[];
		selected: T | T[] | undefined;
		onChange: (value: T) => void;
		multiple?: boolean;
		columns?: 1 | 2 | 3;
	} = $props();

	function isSelected(value: T): boolean {
		return Array.isArray(selected) ? selected.includes(value) : selected === value;
	}
</script>

<div
	class={clsx(
		"grid gap-3",
		columns === 1 && "grid-cols-1",
		columns === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2",
	)}
	role={multiple ? "group" : "radiogroup"}
>
	{#each choices as choice (choice.value)}
		{const active = $derived(isSelected(choice.value))}
		<button
			type="button"
			role={multiple ? "checkbox" : "radio"}
			aria-checked={active}
			aria-label={$t(choice.label)}
			disabled={choice.disabled}
			style:--focus-outline={active ? "var(--secondary)" : undefined}
			onclick={() => onChange(choice.value)}
			class={clsx(
				"hoverable flex items-center gap-3 rounded-lg border-2 bg-panel p-4 text-left",
				active ? "border-primary bg-primary/10" : "border-quaternary hover:border-secondary/60",
				choice.disabled && "disabled",
			)}
		>
			{#if choice.icon}
				<Icon
					icon={choice.icon}
					width={26}
					class={clsx("mt-0.5 shrink-0", active ? "text-primary" : "text-text-alt")}
				/>
			{/if}
			<span class="flex min-w-0 flex-1 flex-col gap-1">
				<span class="font-heading text-lg font-medium wrap-break-word">{$t(choice.label)}</span>
				{#if choice.description}
					<span class="text-sm wrap-break-word text-text-alt">{$t(choice.description)}</span>
				{/if}
				{#if choice.status}
					<span
						class={clsx(
							"text-xs font-medium",
							choice.status.checking
								? "text-text-alt"
								: choice.status.available
									? "text-green-400"
									: "text-yellow-400",
						)}
					>
						{$t(choice.status.label)}
					</span>
				{/if}
			</span>
			<Icon
				icon={active
					? multiple
						? "ri:checkbox-circle-fill"
						: "ri:radio-button-fill"
					: multiple
						? "ri:checkbox-blank-circle-line"
						: "ri:radio-button-line"}
				width={24}
				class={clsx("shrink-0", active ? "text-primary" : "text-text-alt")}
			/>
		</button>
	{/each}
</div>
