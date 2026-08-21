import type { SpriteAnimation } from "./SpriteAnimation";
import type { Sprite } from "./Sprite";
import type { Texture } from "../Texture";
import type { SpriteBatch } from "../SpriteBatch";

export class SpriteAnimator {

    private animation: SpriteAnimation | null = null;
    private elapsed = 0;
    private currentIndex = 0;
    private finished = false;
    private flipX = false;
    private flipY = false;

    setAnimation(animation: SpriteAnimation, restart: boolean = true): void {

        this.animation = animation;

        if (restart)
            this.restart();

    }

    restart(): void {

        this.elapsed = 0;
        this.currentIndex = 0;

        this.finished = false;

    }

    setFlip(flipX: boolean, flipY: boolean): void {

        this.flipX = flipX;
        this.flipY = flipY;

    }

    update(dt: number): void {

        if (!this.animation)
            return;

        this.elapsed += dt;

        const result = this.animation.frameIndexAtTime(this.elapsed);

        this.currentIndex = result.index;
        this.finished = result.finished;

    }

    get currentAnimation(): SpriteAnimation | null {
        return this.animation;
    }

    get isFinished(): boolean {
        return this.finished;
    }

    get currentSprite(): Sprite | null {

        if (!this.animation)
            return null;

        if (this.currentIndex < 0 || this.currentIndex >= this.animation.frames.length)
            return null;

        return this.animation.frames[this.currentIndex];

    }

    get texture(): Texture | null {

        const sprite = this.currentSprite;

        return sprite ? sprite.texture : null;

    }

    get u0(): number {

        const sprite = this.currentSprite;

        if (!sprite)
            return 0;

        return this.flipX ? sprite.u1 : sprite.u0;

    }

    get v0(): number {

        const sprite = this.currentSprite;

        if (!sprite) 
            return 0;

        return this.flipY ? sprite.v1 : sprite.v0;

    }

    get u1(): number {

        const sprite = this.currentSprite;

        if (!sprite)
            return 0;

        return this.flipX ? sprite.u0 : sprite.u1;

    }

    get v1(): number {

        const sprite = this.currentSprite;

        if (!sprite)
            return 0;

        return this.flipY ? sprite.v0 : sprite.v1;

    }

    draw(
        batch: SpriteBatch,
        x: number,
        y: number,
        rotation: number = 0,
        r: number = 1,
        g: number = 1,
        b: number = 1,
        a: number = 1,
        scaleX: number = 1,
        scaleY: number = 1
    ): void {

        const sprite = this.currentSprite;

        if (!sprite)
            return;

        const u0 = this.flipX ? sprite.u1 : sprite.u0;
        const v0 = this.flipY ? sprite.v1 : sprite.v0;
        const u1 = this.flipX ? sprite.u0 : sprite.u1;
        const v1 = this.flipY ? sprite.v0 : sprite.v1;

        batch.draw(
            sprite.texture,
            x,
            y,
            sprite.width * scaleX,
            sprite.height * scaleY,
            u0,
            v0,
            u1,
            v1,
            rotation,
            r,
            g,
            b,
            a
        );
        
    }

}