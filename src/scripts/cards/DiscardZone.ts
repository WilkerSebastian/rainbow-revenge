import { UIElement } from "../../lib/ui/UIElement";
import type { SpriteBatch } from "../../lib/renderer/SpriteBatch";
import type { Texture } from "../../lib/renderer/Texture";
import type { BitmapFont } from "../../lib/ui/BitmapFont";

export class DiscardZone extends UIElement {

    public discardCount: number = 0;
    public isHoveredByCard: boolean = false;

    private whiteTexture: Texture;
    private font: BitmapFont;

    constructor(whiteTexture: Texture, font: BitmapFont, width: number = 130, height: number = 120) {

        super();

        this.whiteTexture = whiteTexture;
        this.font = font;

        this.setSize(width, height);
        this.zIndex = 12;

    }

    override draw(batch: SpriteBatch): void {

        const w = this.width;
        const h = this.height;

        const left = this.x - w * 0.5;
        const top = this.y - h * 0.5;

        const bgR = this.isHoveredByCard ? 0.35 : 0.12;
        const bgG = this.isHoveredByCard ? 0.15 : 0.12;
        const bgB = this.isHoveredByCard ? 0.15 : 0.16;

        const borderR = this.isHoveredByCard ? 0.95 : 0.35;
        const borderG = this.isHoveredByCard ? 0.40 : 0.35;
        const borderB = this.isHoveredByCard ? 0.40 : 0.42;

        this.drawRect(batch, left, top, w, h, bgR, bgG, bgB, 0.90);
        this.drawRectOutline(batch, left, top, w, h, 2, borderR, borderG, borderB, 1.0);

        this.font.draw(batch, "DESCARTE", this.x, top + 14, {
            scale: 0.50,
            align: "center",
            r: 0.9, g: 0.9, b: 0.95, a: 1
        });

        this.font.draw(batch, "TÁTICO", this.x, top + 28, {
            scale: 0.45,
            align: "center",
            r: 0.7, g: 0.7, b: 0.75, a: 1
        });

        this.font.draw(batch, `Cemitério: ${this.discardCount}`, this.x, top + 62, {
            scale: 0.42,
            align: "center",
            r: 0.8, g: 0.8, b: 0.85, a: 1
        });

        this.font.draw(batch, "Próx. turno: 2 cartas", this.x, top + 85, {
            scale: 0.35,
            align: "center",
            r: 0.4, g: 0.85, b: 0.5, a: 1
        });

    }

    private drawRect(batch: SpriteBatch, x: number, y: number, w: number, h: number, r: number, g: number, b: number, a: number): void {
        batch.draw(this.whiteTexture, x + w * 0.5, y + h * 0.5, w, h, 0, 0, 1, 1, 0, r, g, b, a);
    }

    private drawRectOutline(batch: SpriteBatch, x: number, y: number, w: number, h: number, thick: number, r: number, g: number, b: number, a: number): void {

        this.drawRect(batch, x, y, w, thick, r, g, b, a);

        this.drawRect(batch, x, y + h - thick, w, thick, r, g, b, a);

        this.drawRect(batch, x, y, thick, h, r, g, b, a);

        this.drawRect(batch, x + w - thick, y, thick, h, r, g, b, a);

    }

}