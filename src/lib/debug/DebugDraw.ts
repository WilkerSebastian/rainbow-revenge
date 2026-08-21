import { createWhiteTexture } from "../renderer/WhiteTexture";
import type { Texture } from "../renderer/Texture";
import type { SpriteBatch } from "../renderer/SpriteBatch";
import type { Rect } from "../math/collision/Collision2D";
import { BitmapFont } from "../ui/BitmapFont";
import { createCanvasFont } from "../ui/CanvasFont";

export class DebugDraw {

    private readonly white: Texture;

    private readonly font: BitmapFont;

    constructor(gl: WebGL2RenderingContext) {

        this.white = createWhiteTexture(gl);
    
        this.font = createCanvasFont(gl, { fontSize: 16 });
    
    }

    text(
        batch: SpriteBatch,
        text: string,
        x: number,
        y: number,
        r: number = 1,
        g: number = 1,
        b: number = 1,
        a: number = 1,
        scale: number = 1
    ): void {
        this.font.draw(batch, text, x, y, {
            r,
            g,
            b,
            a,
            scale,
            align: "left",
        });
    }

    label(
    batch: SpriteBatch,
    text: string,
    x: number,
    y: number,
    r: number = 1,
    g: number = 1,
    b: number = 1,
    a: number = 1,
    scale: number = 1,
    padding: number = 4
  ): void {

        const size = this.font.measure(text, scale);

        this.rect(
            batch,
            x - padding,
            y - padding,
            size.width + padding * 2,
            size.height + padding * 2,
            0,
            0,
            0,
            0.6
        );

        this.font.draw(batch, text, x, y, {
            r,
            g,
            b,
            a,
            scale,
            align: "left",
        });
        
    }

    rect(
        batch: SpriteBatch,
        x: number,
        y: number,
        width: number,
        height: number,
        r: number = 1,
        g: number = 0,
        b: number = 1,
        a: number = 0.35
    ): void {
        batch.draw(
            this.white,
            x + width * 0.5,
            y + height * 0.5,
            width,
            height,
            0,
            0,
            1,
            1,
            0,
            r,
            g,
            b,
            a
        );
    }

    rectCenter(
        batch: SpriteBatch,
        centerX: number,
        centerY: number,
        width: number,
        height: number,
        r: number = 1,
        g: number = 0,
        b: number = 1,
        a: number = 0.35
    ): void {
        batch.draw(
            this.white,
            centerX,
            centerY,
            width,
            height,
            0,
            0,
            1,
            1,
            0,
            r,
            g,
            b,
            a
        );
    }

    collisionRect(
        batch: SpriteBatch,
        rect: Rect,
        r: number = 0,
        g: number = 1,
        b: number = 0,
        a: number = 0.35
    ): void {
        this.rect(batch, rect.x, rect.y, rect.width, rect.height, r, g, b, a);
    }

    line(
        batch: SpriteBatch,
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        thickness: number = 1,
        r: number = 1,
        g: number = 0,
        b: number = 1,
        a: number = 1
    ): void {

        const dx = x2 - x1;
        const dy = y2 - y1;

        const length = Math.sqrt(dx * dx + dy * dy);
        const rotation = Math.atan2(dy, dx);

        const centerX = (x1 + x2) * 0.5;
        const centerY = (y1 + y2) * 0.5;

        batch.draw(
            this.white,
            centerX,
            centerY,
            length,
            thickness,
            0,
            0,
            1,
            1,
            rotation,
            r,
            g,
            b,
            a
        );

    }

    rectOutline(
        batch: SpriteBatch,
        x: number,
        y: number,
        width: number,
        height: number,
        thickness: number = 1,
        r: number = 1,
        g: number = 0,
        b: number = 1,
        a: number = 1
    ): void {

        this.line(batch, x, y, x + width, y, thickness, r, g, b, a);

        this.line(batch, x + width, y, x + width, y + height, thickness, r, g, b, a);

        this.line(batch, x + width, y + height, x, y + height, thickness, r, g, b, a);

        this.line(batch, x, y + height, x, y, thickness, r, g, b, a);

    }

    point(
        batch: SpriteBatch,
        x: number,
        y: number,
        size: number = 4,
        r: number = 1,
        g: number = 1,
        b: number = 0,
        a: number = 1
    ): void {
        batch.draw(this.white, x, y, size, size, 0, 0, 1, 1, 0, r, g, b, a);
    }

    cross(
        batch: SpriteBatch,
        x: number,
        y: number,
        size: number = 8,
        thickness: number = 1,
        r: number = 1,
        g: number = 1,
        b: number = 0,
        a: number = 1
    ): void {

        const half = size * 0.5;

        this.line(batch, x - half, y, x + half, y, thickness, r, g, b, a);
        this.line(batch, x, y - half, x, y + half, thickness, r, g, b, a);

    }

    dispose(): void {
        this.white.dispose();
    }

}