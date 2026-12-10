<script lang="ts">
	import { onDestroy, onMount } from "svelte";
	import { get } from "svelte/store";
	import Slide from "#lib/components/onboarding/Slide.svelte";
	import Button from "#lib/components/settings/Button.svelte";
	import BleSection from "#lib/components/pairing/BleSection.svelte";
	import BleDeviceCard from "#lib/components/pairing/BleDeviceCard.svelte";
	import { bleModelLabel } from "#lib/util/ble";
	import { invoke } from "#lib/api/backend";
	import { t } from "#lib/lang/index";
	import { error, info } from "#lib/log/index";
	import { markRestartRequired } from "#lib/onboarding/session";
	import { nextStepPath, onboardingContext } from "#lib/onboarding/steps";
	import { getBlePairingDevices } from "#lib/backend/ble-pairing";
	import { backendSnapshot } from "#lib/backend/state";
	import { ToastManager } from "#lib/util/toast.svelte";
	import { isOn, knownTrackers } from "#lib/store/index";
	import { forgetBleDevice, saveBleDevice, savedBleDevices } from "#lib/store/ble-devices";
	import { serialFromBleName } from "#lib/util/index";
	import type { Capabilities } from "$shared/ipc/channels";

	let scanning = $state(false);
	let capabilities: Capabilities | undefined = $state();

	const devices = $derived(getBlePairingDevices($backendSnapshot, $savedBleDevices, $knownTrackers));
	const next = $derived(nextStepPath("/onboarding/setup/bluetooth", $onboardingContext));
	const bluetoothUnavailable = $derived(capabilities?.["bluetooth-le"].available === false);

	const savedDevices = $derived(devices.pairedDevices);
	const found = $derived([...devices.discoveredDevices].sort((a, b) => (b.rssi ?? -999) - (a.rssi ?? -999)));

	async function scan() {
		if (scanning || bluetoothUnavailable) return;
		scanning = true;

		try {
			await invoke("scanBlePreview");
			info(["onboarding", "bluetooth"], "Started BLE scan");
		} catch (err) {
			error(["onboarding", "bluetooth"], `Failed to scan for Bluetooth trackers: ${String(err)}`);
			ToastManager.add({
				type: "error",
				message: get(t)("onboarding.steps.bluetooth.scan_failed", { error: String(err) }),
			});
		} finally {
			scanning = false;
		}
	}

	async function save(deviceName: string) {
		const serial = serialFromBleName(deviceName).trim();
		if (!deviceName.includes("-") || !serial) {
			ToastManager.add({ type: "error", message: get(t)("home.pairing.error.invalid_advertisement") });
			return;
		}

		try {
			await saveBleDevice({ serial, advertisedName: deviceName, confirmed: true });
			info(["onboarding", "bluetooth"], `Saved Bluetooth tracker: ${serial}`);
		} catch (err) {
			ToastManager.add({
				type: "error",
				message: get(t)("home.pairing.error.failed_save", { name: serial, error: String(err) }),
			});
		}
	}

	async function forget(id: string) {
		const device = savedDevices.find((item) => item.id === id);
		if (!device) return;
		try {
			if ($isOn) await invoke("forgetBleTarget", id);
			await forgetBleDevice(id);
			info(["onboarding", "bluetooth"], `Forgot Bluetooth tracker: ${id}`);
		} catch (err) {
			ToastManager.add({
				type: "error",
				message: get(t)("home.pairing.error.failed_forget", { name: device.deviceName, error: String(err) }),
			});
		}
	}

	onMount(async () => {
		try {
			capabilities = await window.slimetora?.getCapabilities();
		} catch (err) {
			error(["onboarding", "bluetooth"], `Could not check Bluetooth availability: ${String(err)}`);
		}
		if (capabilities?.["bluetooth-le"].available !== false) void scan();
	});

	onDestroy(() => {
		void invoke("stopBlePreview").catch((err) =>
			error(["onboarding", "bluetooth"], `Failed to stop the Bluetooth scan: ${String(err)}`),
		);
	});
</script>

<Slide
	title={$t("onboarding.steps.bluetooth.title")}
	body={["onboarding.steps.bluetooth.body"]}
	warning={bluetoothUnavailable && found.length === 0 && savedDevices.length === 0
		? "onboarding.steps.bluetooth.unavailable"
		: undefined}
	back="/onboarding/setup/connect"
	{next}
	wide
>
	{#if $isOn === true}
		<p class="mb-4 rounded-md bg-quaternary p-3 text-center text-sm text-text-alt">
			{$t("onboarding.steps.bluetooth.session_running")}
		</p>
	{/if}

	<div class="flex flex-col gap-4">
		{#if savedDevices.length > 0}
			<BleSection title={$t("onboarding.steps.bluetooth.saved_devices")}>
				{#each savedDevices as device (device.id)}
					<BleDeviceCard
						name={device.deviceName}
						badge={$t("onboarding.steps.bluetooth.saved")}
						bodyPart={device.bodyPart || $t("home.pairing.bluetooth.body_part_unknown")}
						model={device.trackerType ? bleModelLabel(device.trackerType) : undefined}
					>
						<Button
							label={$t("home.pairing.bluetooth.forget")}
							icon="mdi:delete-outline"
							background="quaternary"
							className="text-xs h-7 px-2"
							onClick={() => forget(device.id)}
						/>
					</BleDeviceCard>
				{/each}
			</BleSection>
		{/if}

		<BleSection
			title={$t("onboarding.steps.bluetooth.discovered_devices")}
			isEmpty={found.length === 0}
			emptyText={scanning ? $t("onboarding.steps.bluetooth.searching") : $t("onboarding.steps.bluetooth.empty")}
			{scanning}
		>
			{#snippet action()}
				<Button
					label={scanning
						? $t("home.pairing.bluetooth.stop_scanning")
						: $t("home.pairing.bluetooth.scan_devices")}
					icon={scanning ? "mdi:stop" : "mdi:magnify"}
					background={scanning ? "danger" : "primary"}
					disabled={bluetoothUnavailable || $isOn === true}
					onClick={scan}
				/>
			{/snippet}

			{#each found as device (device.endpointId)}
				<BleDeviceCard name={device.deviceName} rssi={device.rssi} endpointId={device.endpointId}>
					<Button
						label={$t("home.pairing.bluetooth.save")}
						icon="mdi:link"
						background="primary"
						className="text-xs h-7 px-2"
						onClick={() => save(device.deviceName)}
					/>
				</BleDeviceCard>
			{/each}
		</BleSection>
	</div>
</Slide>
