import type { Component } from "svelte";

export type ToastType = "success" | "error" | "info" | "warning";

type BaseToast = {
	id: number;
	type: ToastType;
	disappearing: boolean;
	durations: {
		enter: number;
		stay: number;
		exit: number;
	};
};

export type StringToast = BaseToast & {
	message: string;
};

export type ComponentToast<T> = BaseToast & {
	message: ToastComponent<T>;
	additional: T;
};

export type Toast<T = unknown> = StringToast | ComponentToast<T>;

export type ToastProps<T = unknown> = Omit<ComponentToast<T>, "disappearing">;

export type ToastExports = {
	title?: string;
};

export type ToastComponent<T> = Component<ToastProps<T>, ToastExports>;

type RecursivePartial<T> = {
	[P in keyof T]?: T[P] extends (infer U)[]
		? RecursivePartial<U>[]
		: T[P] extends object | undefined
			? RecursivePartial<T[P]>
			: T[P];
};

type BaseToastOptions = Omit<RecursivePartial<BaseToast>, "id"> & {
	disappearing?: boolean;
};

export type StringToastOptions = BaseToastOptions & {
	message: string;
};

export type ComponentToastOptions<T> = BaseToastOptions & {
	message: ToastComponent<T>;
	additional: T;
};

export type ToastOptions<T = unknown> = StringToastOptions | ComponentToastOptions<T>;

const durationDefault = (disappearing: boolean) => ({
	enter: 300,
	stay: disappearing ? 5000 : 86400000, // 24h cause why not
	exit: 500,
});

class ToastState {
	private pId = $state(0);
	private pToasts = $state<Toast<unknown>[]>([]);
	private remaining = new Map<number, number>();
	private lastResumedAt = new Map<number, number>();
	private pausedIds = new Set<number>();

	public add<T>(toast: Toast<T>) {
		this.pToasts.push(toast as Toast<unknown>);
	}

	public remove(id: number) {
		this.pToasts = this.pToasts.filter((toast) => toast.id !== id);
		this.remaining.delete(id);
		this.lastResumedAt.delete(id);
		this.pausedIds.delete(id);
	}

	public id(): number {
		return this.pId++;
	}

	public arm(id: number, totalMs: number, paused: boolean): void {
		this.remaining.set(id, totalMs);
		if (paused) {
			this.pausedIds.add(id);
		} else {
			this.lastResumedAt.set(id, Date.now());
		}
	}

	public setVisible(ids: Set<number>, onStateChange: (id: number, remainingMs: number, paused: boolean) => void) {
		const now = Date.now();
		for (const toast of this.pToasts) {
			const remaining = this.remaining.get(toast.id);
			if (remaining === undefined) continue;
			const wasPaused = this.pausedIds.has(toast.id);
			const isVisible = ids.has(toast.id);

			if (!wasPaused && !isVisible) {
				// pause, storing the remaining time and clearing the last resumed timestamp
				const resumedAt = this.lastResumedAt.get(toast.id);
				if (resumedAt !== undefined) this.remaining.set(toast.id, remaining - (now - resumedAt));
				this.lastResumedAt.delete(toast.id);
				this.pausedIds.add(toast.id);

				const left = this.remaining.get(toast.id) ?? 0;
				if (left > 0) onStateChange(toast.id, left, true);
			} else if (wasPaused && isVisible) {
				// resume, storing the last resumed timestamp and clearing the paused state
				this.pausedIds.delete(toast.id);
				this.lastResumedAt.set(toast.id, now);

				const left = this.remaining.get(toast.id) ?? 0;
				if (left > 0) onStateChange(toast.id, left, false);
			}
		}
	}

	public get toasts() {
		return this.pToasts;
	}
}

export class ToastManager {
	static pToasts = new ToastState();
	private static timers = new Map<number, ReturnType<typeof setTimeout>>();

	private static schedule(id: number, remainingMs: number, paused: boolean): void {
		const previous = this.timers.get(id);
		if (previous) clearTimeout(previous);
		if (paused) {
			this.timers.delete(id);
			return;
		}

		const timer = setTimeout(() => {
			this.timers.delete(id);
			this.remove(id);
		}, remainingMs);
		this.timers.set(id, timer);
	}

	public static add<T = unknown>(toastOptions: ToastOptions<T>): number {
		if (typeof toastOptions.message === "string") {
			const existing = this.pToasts.toasts.find(
				(toast) =>
					typeof toast.message === "string" &&
					toast.type === (toastOptions.type ?? "info") &&
					toast.message === toastOptions.message,
			);
			if (existing) return existing.id;
		}

		const id = this.pToasts.id();
		const {
			type = "info",
			disappearing = true,
			durations: d = durationDefault(toastOptions.disappearing ?? true),
		} = toastOptions;
		const durations = {
			...durationDefault(disappearing),
			...d,
		};

		if (typeof toastOptions.message === "string") {
			const newToast: StringToast = {
				id,
				type,
				message: toastOptions.message,
				disappearing,
				durations,
			};

			this.pToasts.add(newToast);
		} else {
			const newToast: ComponentToast<T> = {
				id,
				type,
				message: toastOptions.message,
				disappearing,
				durations,
				additional: (toastOptions as ComponentToastOptions<T>).additional,
			};

			this.pToasts.add(newToast);
		}

		const total = durations.enter + durations.stay + durations.exit;
		this.pToasts.arm(id, total, false);
		this.schedule(id, total, false);
		return id;
	}

	public static remove(id: number) {
		const timer = this.timers.get(id);
		if (timer) clearTimeout(timer);
		this.timers.delete(id);
		this.pToasts.remove(id);
	}

	public static setVisible(ids: Set<number>): void {
		this.pToasts.setVisible(ids, (id, remainingMs, paused) => this.schedule(id, remainingMs, paused));
	}

	public static get toasts() {
		return this.pToasts.toasts;
	}
}

export const MAX_VISIBLE_TOASTS = 5;
