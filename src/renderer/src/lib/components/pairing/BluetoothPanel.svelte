<script lang="ts">
	import Icon from "@iconify/svelte";
	import { t } from "#lib/lang/index";
	import Button from "#lib/components/settings/Button.svelte";
	import BleSection from "./BleSection.svelte";
	import BleDeviceCard from "./BleDeviceCard.svelte";
	import { bleModelLabel } from "#lib/util/ble";
	import type { PairedDevice, TrackerDevice } from "./types";

	let {
		pairedDevices,
		discoveredDevices,
		isScanning,
		enabled,
		onToggleScan,
		onPair,
		onConnect,
		onUnpair,
		onUnpairAll,
		onForget,
	}: {
		pairedDevices: PairedDevice[];
		discoveredDevices: TrackerDevice[];
		isScanning: boolean;
		enabled: boolean;
		onToggleScan: () => void;
		onPair: (endpointId: string, name: string) => void;
		onConnect: (id: string) => void;
		onUnpair: (endpointId: string) => void;
		onUnpairAll: () => void;
		onForget: (id: string) => void;
	} = $props();
</script>

<div class="rounded-lg bg-panel p-6">
	<div class="mb-4 flex items-center gap-3">
		<Icon icon="mdi:bluetooth" width={24} class="text-secondary" />
		<h2 class="text-xl font-semibold">{$t("home.pairing.bluetooth.title")}</h2>
	</div>

	<div class="grid grid-cols-1 gap-4">
		<BleSection
			title={$t("home.pairing.bluetooth.paired_devices")}
			isEmpty={pairedDevices.length === 0}
			emptyText={$t("home.pairing.bluetooth.no_paired_devices")}
		>
			{#snippet action()}
				{#if pairedDevices.length > 0}
					<Button
						label={$t("home.pairing.bluetooth.unpair_all")}
						icon="mdi:link-off"
						background="danger"
						disabled={!enabled || !pairedDevices.some((device) => device.connectedVia === "ble")}
						onClick={onUnpairAll}
					/>
				{/if}
			{/snippet}

			{#each pairedDevices as device (device.id)}
				{const connected = $derived(device.connectedVia === "ble")}
				<BleDeviceCard
					name={device.deviceName}
					badge={connected
						? $t("home.pairing.bluetooth.connected")
						: $t("home.pairing.bluetooth.disconnected")}
					badgeClass={connected ? "bg-green-500" : "bg-gray-500"}
					bodyPart={device.bodyPart || $t("home.pairing.bluetooth.body_part_unknown")}
					model={device.trackerType ? bleModelLabel(device.trackerType) : undefined}
				>
					{#if connected && device.endpointId}
						<Button
							label={$t("home.pairing.bluetooth.disconnect")}
							icon="mdi:link-off"
							background="danger"
							disabled={!enabled}
							className="text-xs h-7 px-2"
							onClick={() => onUnpair(device.endpointId!)}
						/>
					{:else}
						<Button
							label={$t("home.pairing.bluetooth.connect")}
							icon="mdi:link-variant"
							background="primary"
							disabled={!enabled || device.connectedVia === "serial"}
							className="text-xs h-7 px-2"
							onClick={() => onConnect(device.id)}
						/>
					{/if}
					<Button
						label={$t("home.pairing.bluetooth.forget")}
						icon="mdi:delete-outline"
						background="quaternary"
						className="text-xs h-7 px-2"
						onClick={() => onForget(device.id)}
					/>
				</BleDeviceCard>
			{/each}
		</BleSection>

		<BleSection
			title={$t("home.pairing.bluetooth.discovered_devices")}
			isEmpty={discoveredDevices.length === 0}
			emptyText={isScanning
				? $t("home.pairing.bluetooth.searching")
				: $t("home.pairing.bluetooth.no_devices_found")}
			scanning={isScanning}
		>
			{#snippet action()}
				<Button
					label={isScanning
						? $t("home.pairing.bluetooth.stop_scanning")
						: $t("home.pairing.bluetooth.scan_devices")}
					icon={isScanning ? "mdi:stop" : "mdi:magnify"}
					background={isScanning ? "danger" : "primary"}
					onClick={onToggleScan}
				/>
			{/snippet}

			{#each discoveredDevices as device (device.endpointId)}
				<BleDeviceCard name={device.deviceName} rssi={device.rssi} endpointId={device.endpointId}>
					<Button
						label={enabled ? $t("home.pairing.bluetooth.connect") : $t("home.pairing.bluetooth.save")}
						icon="mdi:link"
						background="primary"
						className="text-xs h-7 px-2"
						onClick={() => onPair(device.endpointId, device.deviceName)}
					/>
				</BleDeviceCard>
			{/each}
		</BleSection>
	</div>
</div>
