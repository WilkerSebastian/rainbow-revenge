import type { FloatingTextType } from "../../@types";
import { GameObject } from "../../lib/gs/GameObject";
import type { SpriteBatch } from "../../lib/renderer/SpriteBatch";
import type { BitmapFont } from "../../lib/ui/BitmapFont";

export const FLOAT_COLORS: Record<FloatingTextType, { r: number; g: number; b: number }> = {
    damage: { r: 1.0, g: 0.3, b: 0.3 },
    heal: { r: 0.3, g: 1.0, b: 0.4 },
    shield: { r: 0.4, g: 0.7, b: 1.0 },
    poison: { r: 0.7, g: 0.3, b: 1.0 }
};

export class FloatingText extends GameObject {

    private text: string;
    private font: BitmapFont;
    private type: FloatingTextType;
    private lifetime: number = 1.0;
    private elapsed: number = 0;
    private speed: number = 45;
    private startScale: number = 0.65;

    constructor(
        text: string,
        x: number,
        y: number,
        type: FloatingTextType,
        font: BitmapFont
    ) {

        super();

        this.text = text;
        this.x = x + (Math.random() - 0.5) * 20;
        this.y = y;
        this.type = type;
        this.font = font;
        this.zIndex = 30;

    }

    override update(dt: number): void {

        this.elapsed += dt;
        this.y -= this.speed * dt;

        if (this.elapsed >= this.lifetime)
            this.destroy();

    }

    override draw(batch: SpriteBatch): void {

        const color = FLOAT_COLORS[this.type];

        const alpha = this.getAlpha();

        if (alpha <= 0)
            return;

        this.font.draw(batch, this.text, this.x, this.y, {
            scale: this.startScale,
            align: "center",
            r: color.r,
            g: color.g,
            b: color.b,
            a: alpha
        });

    }

    private getAlpha(): number {

        const fadeStart = this.lifetime * 0.3;

        if (this.elapsed < fadeStart)
            return 1.0;

        const fadeProgress = (this.elapsed - fadeStart) / (this.lifetime - fadeStart);

        return Math.max(0, 1.0 - fadeProgress);
    
    }

}