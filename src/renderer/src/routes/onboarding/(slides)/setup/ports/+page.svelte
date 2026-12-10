<script lang="ts">
	import { goto } from "$app/navigation";
	import { onMount } from "svelte";
	import { get } from "svelte/store";
	import Icon from "@iconify/svelte";
	import clsx from "clsx";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Button from "#lib/components/settings/Button.svelte";
	import Checkbox from "#lib/components/settings/Checkbox.svelte";
	import Switch from "#lib/components/settings/Switch.svelte";
	import { invoke } from "#lib/api/backend";
	import { t } from "#lib/lang/index";
	import { info, warn } from "#lib/log/index";
	import { markRestartRequired } from "#lib/onboarding/session";
	import { nextStepPath, onboardingContext } from "#lib/onboarding/steps";
	import { loadPlatform, platform } from "#lib/store/platform";
	import { advanced, connection } from "#lib/store/settings";
	import { identifiedPortLabel, portLabel, shouldShowPort, type PortIdentity } from "#lib/util/ports";

	let detectedPorts: string[] = $state([]);
	let identifiedPorts: Record<string, PortIdentity> = $state({});
	let wiredModels: Record<string, string> = $state({});
	let refreshing = $state(false);

	const availablePorts = $derived(
		detectedPorts.filter((port) => shouldShowPort(port, $platform, $advanced.showAllSerialPorts)),
	);
	const next = $derived(nextStepPath("/onboarding/setup/ports", $onboardingContext));

	async function refreshPorts() {
		refreshing = true;
		try {
			await loadPlatform();
			detectedPorts = (await invoke("listSerialPorts")).sort();
			try {
				const endpoints = await invoke("discoverSerialPorts", get(connection).ports);
				identifiedPorts = Object.fromEntries(
					endpoints
						.filter((endpoint) => endpoint.dongle || endpoint.model === "wired")
						.map((endpoint) => [
							endpoint.id,
							endpoint.dongle
								? { kind: "dongle" as const, model: endpoint.dongle }
								: { kind: "wired" as const },
						]),
				);
				wiredModels = Object.fromEntries(
					endpoints
						.filter((endpoint) => endpoint.model === "wired")
						.map((endpoint) => [endpoint.id, endpoint.displayName]),
				);
			} catch (err) {
				identifiedPorts = {};
				wiredModels = {};
				warn(["onboarding", "ports"], `Could not identify serial devices: ${String(err)}`);
			}
			info(["onboarding", "ports"], `Retrieved serial ports: ${detectedPorts}`);
		} catch (err) {
			warn(["onboarding", "ports"], `Error refreshing ports: ${err}`);
		} finally {
			refreshing = false;
		}
	}

	const orderedPorts = $derived([
		...availablePorts.filter((port) => identifiedPorts[port]),
		...availablePorts.filter((port) => !identifiedPorts[port]),
	]);

	function setPort(port: string, on: boolean) {
		markRestartRequired();
		connection.update((settings) => ({
			...settings,
			ports: on
				? [...new Set([...settings.ports, port])].sort()
				: settings.ports.filter((value) => value !== port),
		}));
	}

	onMount(refreshPorts);
</script>

<Slide
	title={$t("onboarding.steps.ports.title")}
	body={["onboarding.steps.ports.body"]}
	warning={$connection.ports.length === 0 ? "onboarding.steps.ports.none_selected" : undefined}
	back="/onboarding/setup/connect"
	nextDisabled={$connection.ports.length === 0}
	{next}
>
	<div class="mb-4 flex items-center justify-between gap-4">
		<Button
			label={$t("settings.connection.serial_ports.refresh")}
			icon={refreshing ? "ri:loader-4-line" : "ri:refresh-line"}
			background="secondary"
			className="h-9 max-w-40 px-3 text-sm"
			disabled={refreshing}
			onClick={refreshPorts}
		/>
		<Checkbox
			label={$t("settings.advanced.show_all_ports.name")}
			bind:checked={$advanced.showAllSerialPorts}
			tooltip={$t("settings.advanced.show_all_ports.tooltip")}
			tooltipPosition="left"
			tooltipWidth="240px"
		/>
	</div>

	{#if orderedPorts.length > 0}
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
			{#each orderedPorts as port (port)}
				{@const identified = identifiedPorts[port]}
				<div
					class={clsx(
						"flex min-w-0 items-center justify-between gap-3 rounded-md border-2 p-3",
						identified ? "border-primary/50 bg-primary/10" : "border-quaternary bg-panel",
					)}
				>
					<Switch
						label={portLabel(port, $platform)}
						title={port}
						className="min-w-0 flex-1"
						bind:selected={() => $connection.ports.includes(port), (on) => setPort(port, on)}
					/>
					{#if identified}
						<span class="shrink-0 rounded bg-primary/70 px-2 py-1 text-xs font-medium text-white">
							{identifiedPortLabel(identified, wiredModels[port], $t("onboarding.steps.ports.wired"))}
						</span>
					{/if}
				</div>
			{/each}
		</div>
	{:else}
		<div class="rounded-lg border border-quaternary bg-panel p-8 text-center">
			<Icon icon="ri:usb-line" width={28} class="mx-auto mb-2 text-text-alt" />
			<p class="text-text-alt">{$t("onboarding.steps.ports.empty")}</p>
			<p class="mt-1 text-sm text-text-alt">{$t("onboarding.steps.ports.empty_hint")}</p>
		</div>
	{/if}
</Slide>
