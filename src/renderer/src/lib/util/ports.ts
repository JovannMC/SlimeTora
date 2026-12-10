import type { AppInfo } from "$shared/ipc/channels";

export type PortIdentity = { kind: "dongle"; model: string } | { kind: "wired" };

export function shouldShowPort(port: string, platform: AppInfo["platform"] | null, showAll: boolean): boolean {
	if (showAll) return true;
	if (platform === "linux") return /\/dev\/(ttyUSB|ttyACM|rfcomm)\d+/.test(port);
	if (platform === "darwin") return /^\/dev\/tty\.usbmodem/i.test(port);
	return true;
}

export function portLabel(port: string, platform: AppInfo["platform"] | null): string {
	if (platform === "linux") {
		const linuxPort = port.match(/^\/dev\/tty(USB|ACM)(\d+)$/i);
		if (linuxPort) return `${linuxPort[1]?.toUpperCase()}${linuxPort[2]}`;

		const rfcommPort = port.match(/^\/dev\/rfcomm(\d+)$/i);
		if (rfcommPort) return `rfcomm${rfcommPort[1]}`;
	}

	if (platform === "darwin") {
		const macPort = port.match(/^\/dev\/tty\.usbmodem(.+)$/i);
		if (macPort) return `${macPort[1]}`;
	}

	return port;
}

// endpoint display names already read "HaritoraX 1.1b", so don't prefix them again
export function identifiedPortLabel(
	identity: PortIdentity | undefined,
	wiredName: string | undefined,
	wiredFallback: string,
): string {
	if (!identity) return "";
	if (identity.kind === "dongle") return identity.model;
	return wiredName ?? wiredFallback;
}
