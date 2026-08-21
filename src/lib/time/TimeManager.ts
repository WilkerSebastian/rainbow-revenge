import { Timer } from "./Timer";

export interface ScheduledHandle {
    cancel(): void;
}

interface ManagedEntry {
    timer: Timer;
    cancelled: boolean;
}

export class TimerManager {

    private entries: ManagedEntry[] = [];

    schedule(delay: number, callback: () => void): ScheduledHandle {
        return this.add(delay, false, callback);
    }

    scheduleRepeating(interval: number, callback: () => void): ScheduledHandle {
        return this.add(interval, true, callback);
    }

    update(dt: number): void {

        const snapshot = this.entries.slice();

        for (const entry of snapshot)
            if (!entry.cancelled) 
                entry.timer.update(dt);

        this.entries = this.entries.filter(entry => !entry.cancelled && !entry.timer.isFinished);

    }

    clear(): void {
        this.entries.length = 0;
    }

    get count(): number {
        return this.entries.length;
    }

    private add(
        delay: number,
        looping: boolean,
        callback: () => void
    ): ScheduledHandle {

        const timer = new Timer(delay, looping);

        timer.onComplete(callback);
        timer.start();

        const entry: ManagedEntry = { timer, cancelled: false };

        this.entries.push(entry);

        return {
            cancel: () => {
                entry.cancelled = true;
            },
        };
        
    }

}