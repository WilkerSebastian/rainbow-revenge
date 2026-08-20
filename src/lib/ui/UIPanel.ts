import { UIElement } from "./UIElement";
import type { SpriteBatch } from "../renderer/SpriteBatch";
import type { Texture } from "../renderer/Texture";

export class UIPanel extends UIElement {

    texture: Texture | null = null;

    r = 0.12;
    g = 0.12;
    b = 0.16;
    a = 0.9;

    constructor() {

        super();

        this.interactive = false;

    }

    override draw(batch: SpriteBatch): void {

        if (!this.texture)
            return;
        
        batch.draw(
            this.texture,
            this.x,
            this.y,
            this.width * this.scaleX,
            this.height * this.scaleY,
            0,
            0,
            1,
            1,
            this.rotation,
            this.r,
            this.g,
            this.b,
            this.a
        );

    }

}