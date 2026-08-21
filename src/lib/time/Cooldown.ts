export class Cooldown {

    private remaining = 0;
    private duration: number;

    constructor(duration: number = 0) {
        this.duration = duration;
    }

    trigger(duration?: number): void {

        if (duration !== undefined)
            this.duration = duration;

        this.remaining = this.duration;

    }

    update(dt: number): void {

        if (this.remaining <= 0)
            return

        this.remaining -= dt;

        if (this.remaining < 0)
            this.remaining = 0;
    
    }

    setDuration(duration: number): void {
        this.duration = duration;
    }

    get isReady(): boolean {
        return this.remaining <= 0;
    }

    get progress(): number {

        if (this.duration <= 0)
            return 1;

        return 1 - this.remaining / this.duration;

    }

    get remainingRatio(): number {

        if (this.duration <= 0)
            return 0;

        return this.remaining / this.duration;

    }

    get remainingTime(): number {
        return this.remaining;
    }

    get durationTime(): number {
        return this.duration;
    }
    
}