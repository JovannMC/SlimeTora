<script lang="ts">
	import { onDestroy } from "svelte";
	import BiggerPicture from "@twistedandy/bigger-picture";
	import clsx from "clsx";

	interface Props {
		src: string;
		className?: string;
		alt?: string;
		border?: boolean;
	}

	const { src, alt = "", className, border = true }: Props = $props();

	let trigger: HTMLAnchorElement | undefined = $state();

	let gallery: ReturnType<typeof BiggerPicture> | undefined;
	let ownsGallery = false;

	function getGallery() {
		gallery ??= BiggerPicture();
		return gallery;
	}

	function open(event: MouseEvent) {
		event.preventDefault();
		ownsGallery = true;
		getGallery().open({
			current: trigger as unknown as HTMLElement,
			items: [{ link: src, alt, caption: alt, element: trigger as unknown as HTMLElement }],
			labels: { close: "Close", gallery: "Image" },
		});
	}

	function openOnKeydown(event: KeyboardEvent) {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			open(event as unknown as MouseEvent);
		}
	}

	onDestroy(() => {
		if (ownsGallery) gallery?.close();
	});
</script>

<a
	bind:this={trigger}
	href={src}
	class={clsx(
		"mx-auto block cursor-zoom-in rounded-lg",
		border && "border-2 border-tertiary",
		"focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary",
	)}
	onclick={open}
	onkeydown={openOnKeydown}
>
	<img {src} {alt} class={clsx("mx-auto max-h-64 rounded-md", className)} />
</a>
