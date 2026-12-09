import type {
	BodyPart,
	ConnectionKind,
	DeviceSnapshot,
	DongleSlot,
	EndpointDescriptor,
	Events,
	SettingsApplyResult,
	TrackerModel,
	TrackerSettings,
} from "haritorax-interpreter";

import type { SlimeVRSettings } from "../slimevr-settings";

type InterpreterEventName = Exclude<keyof Events, "log">;
export interface SerializedBackendError {
	message: string;
	name?: string;
	code?: string;
	context?: Record<string, string>;
	cause?: SerializedBackendError;
	causes?: SerializedBackendError[];
}
export type BackendEventName = InterpreterEventName | "session" | "snapshot" | "slimevr-reset";

export type BackendEvents = {
	[E in InterpreterEventName]: E extends "error" ? { error: SerializedBackendError } : Events[E];
} & { session: SessionState; snapshot: BackendSnapshot; "slimevr-reset": Record<string, never> };

export interface BackendEventMessage<E extends BackendEventName = BackendEventName> {
	event: E;
	payload: BackendEvents[E];
}

export const BACKEND_EVENTS = [
	"error",
	"devices",
	"endpoint:connected",
	"endpoint:disconnected",
	"device:connected",
	"device:disconnected",
	"tracker:connected",
	"tracker:disconnected",
	"imu",
	"battery",
	"mag",
	"tap",
	"accelAccuracy",
	"rssi",
	"info",
	"settings",
	"channel",
	"identified",
	"paired",
	"unpaired",
	"button",
] as const satisfies readonly InterpreterEventName[];

export type UserActionName = "ResetYaw" | "Reset" | "ResetMounting" | "PauseTracking";

export interface SlimeVRTrackerDiagnostic {
	status: string;
	bodyPart: string | null;
	tps: number | null;
}

export interface SessionState {
	status: "off" | "starting" | "on" | "stopping" | "error";
	phase?: "connecting" | "searching";
	requestedEnabled: boolean;
	revision: number;
	connectedTrackers?: number;
	slimevrConnected?: boolean;
	slimevrTransport?: "solarxr" | "udp";
	slimevrFallback?: "probe-timeout" | "rejected" | "requested";
	slimevrUdpActions?: boolean;
	slimevrDiagnostics?: Record<string, SlimeVRTrackerDiagnostic>;
	error?: string;
}

export interface BackendSnapshot {
	revision: number;
	endpoints: EndpointDescriptor[];
	previewEndpoints: EndpointDescriptor[];
	connectedEndpointIds: string[];
	devices: DeviceSnapshot[];
	dongleSlots: Record<string, Record<string, "paired" | "unpaired">>;
	dongleChannels: Record<string, number>;
}

export interface SessionOptions {
	modes: ConnectionKind[];
	models: TrackerModel[];
	ports: string[];
	bleSerials: string[];
	heartbeatIntervalMs: number;
	buttonDebounceMs: number;
	slimevr: SlimeVRSettings;
}

export interface PowerOffResult {
	deviceId: string;
	success: boolean;
	skipped?: boolean;
	error?: string;
}

// calls the renderer can make into the main process, by name
export interface BackendCalls {
	startSession(options: SessionOptions): Promise<void>;
	stopSession(): Promise<void>;
	getSessionState(): SessionState;
	getSnapshot(): BackendSnapshot;
	getLatency(endpointId: string, options?: { force: true }): Promise<number | undefined>;
	refreshTracker(trackerId: string): Promise<DeviceSnapshot>;
	setFastData(enabled: boolean): void;
	setVisibleTrackers(trackerIds: string[]): void;
	updateBleTargets(serials: string[]): void;
	forgetBleTarget(serial: string): Promise<void>;
	listSerialPorts(): Promise<string[]>;
	discoverSerialPorts(ports?: string[]): Promise<EndpointDescriptor[]>;
	scanBlePreview(): Promise<EndpointDescriptor[]>;
	stopBlePreview(): Promise<void>;
	discover(): Promise<EndpointDescriptor[]>;
	stopDiscovery(): Promise<void>;
	connect(endpointId: string): Promise<void>;
	disconnect(endpointId: string): Promise<void>;
	setSettings(
		deviceId: string,
		settings: TrackerSettings,
	): Promise<SettingsApplyResult & { failed?: (keyof TrackerSettings)[] }>;
	setBodyPart(deviceId: string, bodyPart: BodyPart): Promise<void>;
	powerOff(deviceId: string | string[]): Promise<PowerOffResult[]>;
	switchCommunication(deviceId: string, mode: "ble" | "serial"): Promise<void>;
	setChannel(endpointId: string, channel: number): Promise<void>;
	pair(endpointId: string, slot: DongleSlot): Promise<void>;
	unpair(endpointId: string, slot: DongleSlot): Promise<void>;
	sendUserAction(deviceId: string, action: UserActionName): void;
}

export type BackendCallName = keyof BackendCalls;

export interface BackendBridge {
	invoke(command: string, args: unknown[]): Promise<unknown>;
	subscribe(handler: (message: BackendEventMessage) => void): void;
}
