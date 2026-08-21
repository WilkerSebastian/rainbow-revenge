export class Timer {

    private elapsed = 0;
    private duration: number;
    private looping: boolean;
    private running = false;

    private completeCallback: (() => void) | null = null;

    constructor(duration: number, looping: boolean = false) {

        this.duration = duration;
        this.looping = looping;

    }

    start(): void {

        this.elapsed = 0;

        this.running = true;

    }

    stop(): void {

        this.running = false;

        this.elapsed = 0;

    }

    pause(): void {
        this.running = false;
    }

    resume(): void {
        this.running = true;
    }

    reset(): void {
        this.elapsed = 0;
    }

    setDuration(duration: number): void {
        this.duration = duration;
    }

    onComplete(callback: () => void): this {

        this.completeCallback = callback;

        return this;

    }

    update(dt: number): void {

        if (!this.running)
            return;

        this.elapsed += dt;

        if (this.elapsed >= this.duration) {

            if (this.looping) {

                this.elapsed = this.duration > 0 ? this.elapsed % this.duration : 0;

                if (this.completeCallback) 
                    this.completeCallback();
                
                return;

            }

            this.elapsed = this.duration;
            this.running = false;

            if (this.completeCallback) 
                this.completeCallback();

        }

    }

    get progress(): number {

        if (this.duration <= 0)
            return 1;

        return Math.min(1, this.elapsed / this.duration);

    }

    get remaining(): number {
        return Math.max(0, this.duration - this.elapsed);
    }

    get elapsedTime(): number {
        return this.elapsed;
    }

    get isRunning(): boolean {
        return this.running;
    }

    get isLooping(): boolean {
        return this.looping;
    }

    get isFinished(): boolean {
        return !this.looping && this.elapsed >= this.duration;
    }
    
}