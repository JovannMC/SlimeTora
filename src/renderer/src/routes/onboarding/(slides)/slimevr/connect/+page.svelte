<script lang="ts">
	import { onDestroy } from "svelte";
	import { get } from "svelte/store";
	import Icon from "@iconify/svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Card from "#lib/components/trackers/Card.svelte";
	import Switch from "#lib/components/settings/Switch.svelte";
	import TrackingStatus from "#lib/components/trackers/TrackingStatus.svelte";
	import { t } from "#lib/lang/index";
	import { error, info } from "#lib/log/index";
	import { startInterpreting, stopInterpreting } from "#lib/backend/index";
	import { sessionState } from "#lib/backend/state";
	import { connectedTrackers, isOn } from "#lib/store/index";
	import { program } from "#lib/store/settings";
	import Button from "#lib/components/settings/Button.svelte";
	import Image from "#lib/components/onboarding/Image.svelte";
	import Hint from "#lib/components/onboarding/Hint.svelte";

	let starting = $state(false);
	let startError = $state<string>();
	let showTrackers = $state(false);
	const status = $derived($sessionState.status);
	const stoppingErroredSession = $derived(status === "error" && !$sessionState.requestedEnabled);
	const tracking = $derived($isOn || status === "on" || status === "starting" || stoppingErroredSession);
	const busy = $derived(starting || status === "starting" || status === "stopping");
	const leftColumn = $derived($connectedTrackers.filter((_, i) => i % 2 === 0));
	const rightColumn = $derived($connectedTrackers.filter((_, i) => i % 2 === 1));
	const hasTrackers = $derived($connectedTrackers.length > 0);
	const statusLabel = $derived.by(() => {
		if (status === "starting") return $t($sessionState.phase === "searching" ? "home.searching" : "home.starting");
		if (status === "on") {
			if ($connectedTrackers.length === 0) return $t("home.searching");
			return $t($sessionState.slimevrConnected ? "home.connected" : "home.slimevr_not_found");
		}

		const labels = {
			off: "home.disconnected",
			stopping: "home.stopping",
			error: stoppingErroredSession ? "home.retry_stop" : "home.session_error",
		} as const;
		return $t(labels[status]);
	});

	async function connect() {
		starting = true;
		startError = undefined;
		try {
			isOn.set(true);
			const started = await startInterpreting();
			if (started === false) {
				startError = get(t)("onboarding.steps.verify.failed_hint");
			} else {
				info(["onboarding", "slimevr", "intro"], "Started tracking session for onboarding");
			}
		} catch (err) {
			startError = String(err);
			isOn.set(false);
			error(["onboarding", "slimevr", "intro"], `Failed to start tracking: ${String(err)}`);
		} finally {
			starting = false;
		}
	}

	async function disconnect() {
		starting = true;
		startError = undefined;
		isOn.set(false);
		try {
			await stopInterpreting();
			info(["onboarding", "slimevr", "intro"], "Stopped tracking session for onboarding");
		} catch (err) {
			error(["onboarding", "slimevr", "intro"], `Failed to stop tracking: ${String(err)}`);
			startError = String(err);
		} finally {
			starting = false;
		}
	}

	async function toggleConnection() {
		if (stoppingErroredSession || tracking) await disconnect();
		else await connect();
	}

	onDestroy(() => {
		if ($sessionState.status === "starting" || $sessionState.status === "error") {
			void stopInterpreting().catch(() => undefined);
		}
	});
</script>

<Slide title="onboarding.steps.slimevr.connect.title" body={["onboarding.steps.slimevr.connect.body"]} wide>
	<div class="flex flex-col gap-6">
		<div class="flex flex-col items-center gap-4 rounded-lg bg-quaternary p-4 md:flex-row md:justify-between">
			<TrackingStatus
				className="gap-4"
				hideBg
				compact
				{status}
				{statusLabel}
				countLabel={$t("home.count", { value: $connectedTrackers.length })}
				{busy}
				disabled={busy}
				restart={stoppingErroredSession}
				errorMessage={startError ?? (status === "error" ? $t("onboarding.steps.verify.failed") : undefined)}
				errorDetails={startError || status === "error" ? $sessionState.error : undefined}
				errorHint={startError || status === "error" ? $t("onboarding.steps.verify.troubleshooting") : undefined}
				onToggle={toggleConnection}
			/>
			<div class="flex flex-col gap-2">
				<Switch
					label={$t("home.settings.precise_data")}
					bind:selected={$program.preciseData}
					variant="tertiary"
				/>
				<Switch label={$t("home.settings.fast_data")} bind:selected={$program.fastData} variant="tertiary" />
				<Switch
					label={$t("home.settings.visualization")}
					bind:selected={$program.visualization}
					variant="tertiary"
				/>
			</div>
		</div>

		<div class="flex flex-col gap-4">
			<Button
				label={$t("onboarding.steps.verify.trackers")}
				icon={showTrackers ? "ri:arrow-up-s-line" : "ri:arrow-down-s-line"}
				background="quaternary"
				onClick={() => (showTrackers = !showTrackers)}
			/>
			{#if showTrackers}
				{#if hasTrackers}
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
						<div class="flex flex-col gap-4">
							{#each leftColumn as tracker (tracker.id)}
								<Card id={tracker.id} type={tracker.tracker_type} variant="onboarding" />
							{/each}
						</div>
						<div class="flex flex-col gap-4">
							{#each rightColumn as tracker (tracker.id)}
								<Card id={tracker.id} type={tracker.tracker_type} variant="onboarding" />
							{/each}
						</div>
					</div>
				{:else}
					<div class="rounded-lg bg-quaternary p-4 py-6 text-center text-sm">
						<Icon icon="ri:link" width={24} class="mx-auto mb-2 opacity-50" />
						<p>{$t("onboarding.steps.verify.empty")}</p>
					</div>
				{/if}
			{/if}
		</div>

		<Hint type="info" className="w-fit mx-auto max-w-full">
			<p class="text-sm">{$t("onboarding.steps.slimevr.hint")}</p>
		</Hint>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<Image src="/onboarding/slimevr_connect.avif" alt={$t("onboarding.steps.slimevr.connect.images.1")} />
			<Image src="/onboarding/slimevr_connect_2.avif" alt={$t("onboarding.steps.slimevr.connect.images.2")} />
		</div>
	</div>
</Slide>
