import type { TrackerModel } from "#lib/types/tracker";
import type { ConnectionKind, DongleSlot } from "haritorax-interpreter";

export interface TrackerDevice {
	endpointId: string;
	deviceName: string;
	trackerType?: TrackerModel;
	rssi?: number;
}

export interface PairedDevice {
	id: string;
	endpointId: string | undefined;
	deviceName: string;
	connectedVia?: ConnectionKind;
	trackerType?: TrackerModel;
	bodyPart?: string;
	confirmed: boolean;
}

export type SlotStatus = "paired" | "unpaired" | "pairing" | "unpairing" | "detected" | "unknown";

// one of the two tracker slots on a GX dongle port
export interface PortSlot {
	portId: DongleSlot;
	status: SlotStatus;
	trackerName: string;
	bodyPart: string;
}
