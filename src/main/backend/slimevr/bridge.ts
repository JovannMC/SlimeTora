import type { UserActionName } from "$shared/backend/contract";
import type { SlimeVREndpoint, SlimeVRSettings } from "$shared/slimevr-settings";
import type { BatteryInfo, DeviceSnapshot, ImuSample } from "haritorax-interpreter";
import type { SolarXRState } from "./solarxr-client.js";
import { SolarXRBridge } from "./solarxr.js";
import type { UdpBridge } from "./udp.js";

type UdpTransport = Pick<
	UdpBridge,
	| "serverConnected"
	| "supportsUserActions"
	| "deviceConnected"
	| "deviceDisconnected"
	| "imu"
	| "battery"
	| "sendUserAction"
	| "dispose"
>;

type UdpDevice = {
	snapshot: DeviceSnapshot;
	latest: Map<string, ImuSample>;
	battery?: BatteryInfo;
	registeredImuCount?: number;
	initializing?: boolean;
	retryAt?: number;
};

type ConnectionOptions = {
	createUdp: (endpoint: SlimeVREndpoint, onState: () => void) => UdpTransport;
	onState: () => void;
	onSolarXRState: (state: SolarXRState) => void;
	onResetStarted: () => void;
	onFallback: (reason: "probe-timeout" | "rejected") => void;
	onError: (error: unknown) => void;
	probeMs?: number;
	solarxrEnabled?: boolean;
};

export class SlimeVRConnection {
	#solarxr?: SolarXRBridge;
	#udp?: UdpTransport;
	#udpDevices = new Map<string, UdpDevice>();
	#probe?: ReturnType<typeof setTimeout>;
	#mode?: "solarxr" | "udp";
	#fallback?: "probe-timeout" | "rejected" | "requested";
	#settings?: SlimeVRSettings;

	constructor(private readonly options: ConnectionOptions) {
		if ((options.solarxrEnabled ?? true) === false) return;

		this.#solarxr = new SolarXRBridge(
			(state) => {
				if (state.status === "ready") {
					this.#fallback = undefined;
					this.#clearProbe();
					this.#udpDevices.clear();
				} else if (state.status === "rejected") {
					this.#handleRejection();
				}

				options.onSolarXRState(state);
				options.onState();
			},
			options.onError,
			options.onState,
			options.onResetStarted,
		);
	}

	get serverConnected(): boolean {
		return this.#mode === "solarxr"
			? (this.#solarxr?.serverConnected ?? false)
			: (this.#udp?.serverConnected ?? false);
	}

	get transport(): "solarxr" | "udp" | undefined {
		return this.#mode;
	}

	get fallback(): "probe-timeout" | "rejected" | "requested" | undefined {
		return this.#fallback;
	}

	get udpActions(): boolean | undefined {
		return this.#mode === "udp" ? this.#udp?.supportsUserActions : undefined;
	}

	get diagnostics() {
		return this.#mode === "solarxr" ? this.#solarxr?.diagnostics : undefined;
	}

	start(settings: SlimeVRSettings): void {
		if (this.#mode) return;
		this.#settings = settings;
		this.#udpDevices.clear();
		const transport = this.#solarxr ? settings.transport : "udp";
		if (transport === "udp") {
			this.#fallback = "requested";
			this.#startUdp(settings.udp);
			return;
		}
		this.#mode = "solarxr";
		if (transport === "auto") {
			this.#probe = setTimeout(() => {
				this.#probe = undefined;
				if (this.#mode !== "solarxr") return;

				this.#fallback = "probe-timeout";
				this.#solarxr?.dispose();
				this.#switchToUdp(settings.udp, "probe-timeout");
			}, this.options.probeMs ?? 5000);
		}
		this.#solarxr?.start(settings.solarxr);
	}

	imu(sample: ImuSample, snapshot: DeviceSnapshot): void {
		if (this.#mode === "solarxr") this.#solarxr?.imu(sample, snapshot);
		// buffer samples while a SolarXR probe is running (they are replayed if we fall back) or while on UDP
		if (this.#mode !== "udp" && !this.#probe) return;

		let device = this.#udpDevices.get(sample.deviceId);
		if (!device) {
			device = { snapshot, latest: new Map(), battery: snapshot.battery };
			this.#udpDevices.set(sample.deviceId, device);
		} else {
			device.snapshot = snapshot;
		}
		device.latest.set(sample.trackerId, sample);

		if (!this.#udp) return;

		if (device.registeredImuCount === snapshot.imuCount && !device.initializing) this.#udp.imu(sample, snapshot);
		else void this.#initializeUdp(device);
	}

	trackerDisconnected(deviceId: string, trackerId: string): void {
		if (this.#mode === "solarxr") this.#solarxr?.trackerDisconnected(deviceId, trackerId);

		const device = this.#udpDevices.get(deviceId);
		if (!device) return;

		device.latest.delete(trackerId);
		if (!device.latest.size) this.deviceDisconnected(deviceId);
	}

	deviceDisconnected(deviceId: string): void {
		if (this.#mode === "solarxr") this.#solarxr?.deviceDisconnected(deviceId);
		if (this.#udpDevices.delete(deviceId)) void this.#udp?.deviceDisconnected(deviceId).catch(this.options.onError);
	}

	battery(battery: BatteryInfo): void {
		if (this.#mode === "solarxr") this.#solarxr?.battery(battery);

		const device = this.#udpDevices.get(battery.deviceId);
		if (!device) return;

		device.battery = battery;
		this.#udp?.battery(battery);
	}

	sendUserAction(deviceId: string, action: UserActionName): void {
		if (this.#mode === "solarxr") this.#solarxr?.sendUserAction(deviceId, action);
		else this.#udp?.sendUserAction(deviceId, action);
	}

	async dispose(): Promise<void> {
		this.#clearProbe();
		this.#mode = undefined;
		this.#fallback = undefined;
		this.#settings = undefined;
		this.#solarxr?.dispose();

		const udp = this.#udp;
		this.#udp = undefined;
		this.#udpDevices.clear();
		await udp?.dispose();
	}

	#handleRejection(): void {
		if (this.#settings?.transport !== "auto" || this.#mode !== "solarxr") return;

		const endpoint = this.#settings.udp;
		this.#fallback = "rejected";
		this.#clearProbe();
		this.#solarxr?.dispose();
		this.#switchToUdp(endpoint, "rejected");
	}

	#switchToUdp(endpoint: SlimeVREndpoint, reason: "probe-timeout" | "rejected"): void {
		this.#startUdp(endpoint);
		this.options.onFallback(reason);

		for (const device of this.#udpDevices.values()) void this.#initializeUdp(device);
	}

	#clearProbe(): void {
		clearTimeout(this.#probe);
		this.#probe = undefined;
	}

	#startUdp(endpoint: SlimeVREndpoint): void {
		this.#mode = "udp";
		const udp = this.options.createUdp(endpoint, () => {
			if (udp === this.#udp) this.options.onState();
		});
		this.#udp = udp;
		this.options.onState();
	}

	async #initializeUdp(device: UdpDevice): Promise<void> {
		const udp = this.#udp;
		if (!udp || device.initializing || (device.retryAt ?? 0) > Date.now()) return;

		const { snapshot } = device;
		const isCurrent = () => udp === this.#udp && this.#udpDevices.get(snapshot.deviceId) === device;
		device.initializing = true;
		try {
			await udp.deviceConnected(snapshot);
			if (!isCurrent()) return;

			device.registeredImuCount = snapshot.imuCount;
			if (device.battery) udp.battery(device.battery);
			for (const sample of device.latest.values()) udp.imu(sample, device.snapshot);
		} catch (error) {
			if (!isCurrent()) return;
			device.registeredImuCount = undefined;
			device.retryAt = Date.now() + 5000;
			this.options.onError(error);
			return;
		} finally {
			device.initializing = false;
		}

		// A new snapshot may have arrived while the UDP trackers were being created.
		if (isCurrent() && snapshot.imuCount !== device.snapshot.imuCount) {
			void this.#initializeUdp(device);
		}
	}
}
