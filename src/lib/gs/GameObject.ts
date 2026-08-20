import type { SpriteBatch } from "../renderer/SpriteBatch";
import type { Scene } from "../scene/Scene";

export abstract class GameObject {

    public scene: Scene | null = null;

    public enabled = true;
    public destroyed = false;

    public x = 0;
    public y = 0;
    public rotation = 0;
    public scaleX = 1;
    public scaleY = 1;

    private _zIndex = 0;
    private started = false;

    get zIndex(): number {
        return this._zIndex;
    }

    set zIndex(value: number) {

        const safeValue = Number.isFinite(value) ? value : 0;

        if (this._zIndex === safeValue)
            return;

        this._zIndex = safeValue;
        this.scene?.requestSort();

    }

    initialize(): void {

        if (this.destroyed)
            return;

        if (this.started)
            return

        this.started = true;
        this.start();

    }

    destroy(): void {

        if (this.destroyed)
            return;

        this.destroyed = true;
        this.scene?.remove(this);

    }

    start(): void {}

    update(_dt: number): void {}

    fixedUpdate(_dt: number): void {}

    draw(_batch: SpriteBatch): void {}

}