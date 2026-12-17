<script lang="ts">
	import Icon from "@iconify/svelte";
	import clsx from "clsx";

	import type { Snippet } from "svelte";

	export type HintType = "warning" | "info";

	interface Props {
		children: Snippet;
		type: HintType;
		className?: string;
	}

	const { children, type, className }: Props = $props();
	const hintClass = $derived(
		clsx(
			className,
			"flex w-fit max-w-full items-center gap-2 rounded-lg border px-4 py-2 text-left",
			type === "warning" && "border-secondary/60 bg-secondary/10",
			type === "info" && "border-tertiary/60 bg-tertiary/20",
		),
	);

	const icon = $derived(type === "warning" ? "ri:error-warning-line" : "ri:information-line");
	const role = $derived(type === "warning" ? "alert" : undefined);
</script>

<div {role} class={hintClass}>
	<Icon {icon} class={`mt-0.5 shrink-0 ${type === "warning" ? "text-secondary" : "text-white"}`} width={20} />
	{@render children()}
</div>
