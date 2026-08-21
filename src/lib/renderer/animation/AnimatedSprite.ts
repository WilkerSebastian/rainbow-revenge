import { GameObject } from "../../gs/GameObject";
import type { SpriteBatch } from "../SpriteBatch";
import { SpriteAnimator } from "./SpriteAnimator";

export class AnimatedSprite extends GameObject {

    readonly animator = new SpriteAnimator();

    override update(dt: number): void {

        this.animator.update(dt);

        this.onUpdate(dt);

    }

    protected onUpdate(_dt: number): void {}

    override draw(batch: SpriteBatch): void {
        this.animator.draw(
            batch,
            this.x,
            this.y,
            this.rotation,
            1,
            1,
            1,
            1,
            this.scaleX,
            this.scaleY
        );
    }

}