import { Camera2D } from "../camera/Camera2D";
import { GameObject } from "../gs/GameObject";
import { Input } from "../input/Input";
import type { SpriteBatch } from "../renderer/SpriteBatch";

export class Scene {

    public readonly worldCamera: Camera2D;
    public readonly uiCamera: Camera2D;

    private worldObjects: GameObject[] = [];
    private uiObjects: GameObject[] = [];

    private pendingWorldAdds: GameObject[] = [];
    private pendingUIAdds: GameObject[] = [];
    private pendingRemoves: GameObject[] = [];

    private started = false;
    private needsSort = true;

    public input: Input | null = null;

    constructor(viewportWidth: number, viewportHeight: number) {

        this.worldCamera = new Camera2D(viewportWidth, viewportHeight);
        this.uiCamera = new Camera2D(viewportWidth, viewportHeight);

        this.uiCamera.setOrigin(0, 0);

        this.uiCamera.x = 0;
        this.uiCamera.y = 0;
        this.uiCamera.zoom = 1;
        this.uiCamera.rotation = 0;

    }

    setViewport(width: number, height: number): void {

        this.worldCamera.setViewport(width, height);

        this.uiCamera.setViewport(width, height);

    }

    requestSort(): void {
        this.needsSort = true;
    }

    add<T extends GameObject>(gameObject: T): T {

        if (gameObject.destroyed || gameObject.scene !== null) 
            return gameObject;

        gameObject.scene = this;

        this.pendingWorldAdds.push(gameObject);

        return gameObject;

    }

    addUI<T extends GameObject>(gameObject: T): T {

        if (gameObject.destroyed || gameObject.scene !== null)
            return gameObject;

        gameObject.scene = this;

        this.pendingUIAdds.push(gameObject);

        return gameObject;

    }

    remove(gameObject: GameObject): void {

        if (gameObject.scene !== this) 
            return;

        this.pendingRemoves.push(gameObject);

    }

    fixedUpdate(dt: number): void {

        this.ensureStarted();

        this.processPending();

        for (const gameObject of this.worldObjects) {

            if (!gameObject.enabled || gameObject.destroyed || gameObject.scene !== this) 
                continue;

            gameObject.fixedUpdate(dt);

        }

        for (const gameObject of this.uiObjects) {

            if (!gameObject.enabled || gameObject.destroyed || gameObject.scene !== this) 
                continue;

            gameObject.fixedUpdate(dt);

        }

        this.onFixedUpdate(dt);

    }

    update(dt: number): void {

        this.ensureStarted();
        this.processPending();

        for (const gameObject of this.worldObjects) {

            if (!gameObject.enabled || gameObject.destroyed || gameObject.scene !== this)
                continue;


            gameObject.update(dt);

        }

        for (const gameObject of this.uiObjects) {

            if (!gameObject.enabled || gameObject.destroyed || gameObject.scene !== this)
                continue;

            gameObject.update(dt);

        }

        this.onUpdate(dt);

    }

    draw(batch: SpriteBatch): void {

        this.ensureStarted();
        this.processPending();
        this.sortIfNeeded();

        batch.begin(this.worldCamera);

        for (const gameObject of this.worldObjects) {

            if (!gameObject.enabled || gameObject.destroyed || gameObject.scene !== this) 
                continue;
            
            gameObject.draw(batch);

        }

        batch.end();

        batch.begin(this.uiCamera);

        for (const gameObject of this.uiObjects) {

            if (!gameObject.enabled || gameObject.destroyed || gameObject.scene !== this)
                continue;

            gameObject.draw(batch);

        }

        batch.end();

        this.onDraw(batch);

    }

    protected onStart(): void {}

    protected onFixedUpdate(_dt: number): void {}

    protected onUpdate(_dt: number): void {}

    protected onDraw(_batch: SpriteBatch): void {}

    private ensureStarted(): void {

        if (this.started)
            return;

        this.started = true;

        this.onStart();

    }

    private processPending(): void {

        if (this.pendingRemoves.length > 0) {

            const removes = new Set(this.pendingRemoves);

            this.worldObjects = this.worldObjects.filter(
                (gameObject) => !removes.has(gameObject)
            );

            this.uiObjects = this.uiObjects.filter(
                (gameObject) => !removes.has(gameObject)
            );

            this.pendingWorldAdds = this.pendingWorldAdds.filter(
                (gameObject) => !removes.has(gameObject)
            );

            this.pendingUIAdds = this.pendingUIAdds.filter(
                (gameObject) => !removes.has(gameObject)
            );

            for (const gameObject of this.pendingRemoves) {

                if (gameObject.scene === this) 
                    gameObject.scene = null;
                
            }

            this.pendingRemoves.length = 0;

        }

        if (this.pendingWorldAdds.length > 0) {

            for (const gameObject of this.pendingWorldAdds) {

                if (gameObject.scene !== this || gameObject.destroyed) 
                    continue;

                gameObject.initialize();

                if (gameObject.destroyed) 
                    continue;

                this.worldObjects.push(gameObject);

            }

            this.pendingWorldAdds.length = 0;
            this.needsSort = true;

        }

        if (this.pendingUIAdds.length > 0) {

            for (const gameObject of this.pendingUIAdds) {

                if (gameObject.scene !== this || gameObject.destroyed)
                    continue;

                gameObject.initialize();

                if (gameObject.destroyed)
                    continue;

                this.uiObjects.push(gameObject);

            }

            this.pendingUIAdds.length = 0;
            this.needsSort = true;

        }

    }

    private sortIfNeeded(): void {

        if (!this.needsSort) 
            return;

        this.worldObjects.sort((a, b) => a.zIndex - b.zIndex);
        this.uiObjects.sort((a, b) => a.zIndex - b.zIndex);

        this.needsSort = false;

    }

}