import type { PartialOptions } from "overlayscrollbars";

export const scrollbarOptions: PartialOptions = {
	update: {
		// ignore tracker card details mutation events to prevent unnecessary scrollbar updates
		ignoreMutation: ({ target, type }) => {
			if (type === "characterData" && target.parentElement?.id === "imu") {
				return true;
			}
			if (type === "childList" && target instanceof HTMLElement && target.id.startsWith("tracker-details-")) {
				return true;
			}
			return false;
		},
	},
	scrollbars: { autoHide: "leave", autoHideDelay: 100, visibility: "auto", theme: "os-theme-dark" },
};
