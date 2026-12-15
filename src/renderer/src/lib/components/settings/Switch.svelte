<script lang="ts">
	import clsx from "clsx";

	type Props = {
		label?: string;
		title?: string;
		selected?: boolean;
		className?: string;
		disabled?: boolean;
		variant?: "quaternary" | "tertiary";
	};

	let {
		label,
		title,
		selected = $bindable(false),
		className = "",
		disabled = false,
		variant = "quaternary",
	}: Props = $props();
	const id = $props.id();
</script>

<div class={clsx("relative flex min-w-0 items-center gap-3", className)}>
	<label class="flex min-w-0 flex-1 cursor-pointer items-center gap-3 select-none">
		<input
			{id}
			type="checkbox"
			class="peer sr-only"
			bind:checked={selected}
			{disabled}
			onkeydown={(event) => {
				if (event.key === "Enter" && !disabled) {
					event.preventDefault();
					selected = !selected;
				}
			}}
		/>
		<span
			class={clsx(
				"relative h-5 w-10 shrink-0 cursor-pointer rounded-full transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-secondary peer-focus-visible:ring-offset-panel",
				disabled && "disabled",
				variant === "quaternary"
					? selected
						? "bg-primary"
						: "bg-quaternary"
					: selected
						? "bg-primary"
						: "bg-tertiary",
			)}
		>
			<span
				class={clsx(
					"absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white transition-all duration-200",
					selected ? "translate-x-5" : "translate-x-0.5",
				)}
			></span>
		</span>
		<span class="min-w-0 flex-1 truncate font-medium select-none" {title}>{label}</span>
	</label>
</div>
