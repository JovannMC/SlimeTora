<script lang="ts">
	import { onDestroy } from "svelte";
	import { get } from "svelte/store";
	import Icon from "@iconify/svelte";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import TrackingStatus from "#lib/components/trackers/TrackingStatus.svelte";
	import { t } from "#lib/lang/index";
	import { error, info } from "#lib/log/index";
	import { startInterpreting, stopInterpreting } from "#lib/backend/index";
	import { backendSnapshot, sessionState } from "#lib/backend/state";
	import { applicableSteps, nextStepPath, onboardingContext } from "#lib/onboarding/steps";
	import { connectedTrackers, isOn } from "#lib/store/index";
	import { ConnectionMode } from "#lib/types/connection";
	import { displayModelName } from "haritorax-interpreter";

	let starting = $state(false);
	let startError = $state<string>();

	const next = $derived(nextStepPath("/onboarding/setup/verify", $onboardingContext));
	const back = $derived.by(() => {
		const steps = applicableSteps($onboardingContext);
		const index = steps.findIndex((step) => step.path === "/onboarding/setup/verify");
		return steps[index - 1]?.path ?? "/onboarding/setup/connect";
	});
	const status = $derived($sessionState.status);
	const stoppingErroredSession = $derived(status === "error" && !$sessionState.requestedEnabled);
	const tracking = $derived($isOn || status === "on" || status === "starting" || stoppingErroredSession);
	const busy = $derived(starting || status === "starting" || status === "stopping");
	const rows = $derived(
		$connectedTrackers.map((tracker) => {
			const device = $backendSnapshot.devices.find((item) => tracker.id.startsWith(`${item.deviceId}:`));
			return {
				id: tracker.id,
				title: tracker.bodyPart ? tracker.bodyPart : tracker.name,
				serial: tracker.id.slice(0, tracker.id.lastIndexOf(":")),
				model: device ? displayModelName(device) : tracker.tracker_type,
				connection: tracker.connection_mode,
				battery: tracker.data.battery?.remaining,
				rssi: tracker.data.rssi,
			};
		}),
	);
	const statusLabel = $derived.by(() => {
		if (status === "starting") return $t($sessionState.phase === "searching" ? "home.searching" : "home.starting");
		if (status === "on") {
			if (rows.length === 0) return $t("home.searching");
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
				info(["onboarding", "verify"], "Started tracking session for onboarding");
			}
		} catch (err) {
			startError = String(err);
			isOn.set(false);
			error(["onboarding", "verify"], `Failed to start tracking: ${String(err)}`);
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
			info(["onboarding", "verify"], "Stopped tracking session for onboarding");
		} catch (err) {
			error(["onboarding", "verify"], `Failed to stop tracking: ${String(err)}`);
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

<Slide
	title={$t("onboarding.steps.verify.title")}
	body={["onboarding.steps.verify.body"]}
	{back}
	nextDisabled={rows.length === 0}
	{next}
	wide
>
	<div class="flex flex-col gap-6">
		<div class="p-4">
			<TrackingStatus
				className="w-fit mx-auto gap-4 px-0 py-1 justify-center"
				hideBg
				compact
				{status}
				{statusLabel}
				countLabel={$t("home.count", { value: rows.length })}
				{busy}
				disabled={busy}
				restart={stoppingErroredSession}
				errorMessage={startError ?? (status === "error" ? $t("onboarding.steps.verify.failed") : undefined)}
				errorDetails={startError || status === "error" ? $sessionState.error : undefined}
				errorHint={startError || status === "error" ? $t("onboarding.steps.verify.troubleshooting") : undefined}
				onToggle={toggleConnection}
			/>
		</div>

		<div class="rounded-lg bg-quaternary p-4">
			<h3 class="mb-3 text-base font-medium">{$t("onboarding.steps.verify.trackers")}</h3>

			{#if rows.length === 0}
				<div class="py-4 text-center text-sm">
					<Icon icon="ri:link" width={24} class="mx-auto mb-2 opacity-50" />
					<p>{$t("onboarding.steps.verify.empty")}</p>
				</div>
			{:else}
				<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
					{#each rows as row (row.id)}
						<div class="flex min-w-0 flex-col gap-1.5 rounded-md bg-tertiary p-2">
							<div class="flex min-w-0 items-center gap-1.5">
								<Icon
									icon={row.connection === ConnectionMode.BLE ? "mdi:bluetooth" : "mdi:usb"}
									width={14}
									class="shrink-0 text-blue-400"
								/>
								<span class="truncate text-xs font-medium text-white">{row.title} ({row.model})</span>
							</div>
							<div class="flex flex-wrap items-center gap-2 text-xs text-text-alt">
								<span class="truncate">{row.serial}</span>
								<span class="flex items-center gap-1">
									<Icon icon="ri:battery-fill" width={12} />
									{row.battery === undefined ? "-" : `${row.battery}%`}
								</span>
								{#if row.rssi !== undefined}
									<span class="flex items-center gap-1">
										<Icon icon="ri:signal-wifi-fill" width={12} />
										{row.rssi}
									</span>
								{/if}
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</Slide>
