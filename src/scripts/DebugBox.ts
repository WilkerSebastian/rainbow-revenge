import { getDebugDraw } from "../lib/debug/debug";
import { GameObject } from "../lib/gs/GameObject";
import { SpriteBatch } from "../lib/renderer/SpriteBatch";

export class DebugBox extends GameObject {

    override start(): void {
        this.x = 200;
        this.y = 200;
    }

    override draw(batch: SpriteBatch): void {
        
        if (import.meta.env.DEV) {

            const debug = getDebugDraw();

            if (debug)
                debug.text(batch, "Texto debug", 0, 0)

        }

    }

}