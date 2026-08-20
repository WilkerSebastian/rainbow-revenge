import { UIElement } from "./UIElement";
import type { SpriteBatch } from "../renderer/SpriteBatch";
import type { Texture } from "../renderer/Texture";

export class UIButton extends UIElement {

    texture: Texture | null = null;

    normalR = 0.22;
    normalG = 0.22;
    normalB = 0.28;
    normalA = 1;

    hoverR = 0.3;
    hoverG = 0.3;
    hoverB = 0.38;
    hoverA = 1;

    pressedR = 0.16;
    pressedG = 0.16;
    pressedB = 0.22;
    pressedA = 1;

    disabledR = 0.12;
    disabledG = 0.12;
    disabledB = 0.15;
    disabledA = 0.7;

    override draw(batch: SpriteBatch): void {

        if (!this.texture)
            return;

        let r = this.normalR;
        let g = this.normalG;
        let b = this.normalB;
        let a = this.normalA;

        if (!this.enabled) {

            r = this.disabledR;
            g = this.disabledG;
            b = this.disabledB;
            a = this.disabledA;

        } 
        else if (this.pressed && this.hovered) {

            r = this.pressedR;
            g = this.pressedG;
            b = this.pressedB;
            a = this.pressedA;

        } 
        else if (this.hovered) {

            r = this.hoverR;
            g = this.hoverG;
            b = this.hoverB;
            a = this.hoverA;

        }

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
            r,
            g,
            b,
            a
        );
        
    }

}