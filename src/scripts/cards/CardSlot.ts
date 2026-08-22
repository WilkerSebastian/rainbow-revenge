import type { Texture } from "../../lib/renderer/Texture";
import { CardUI } from "./CardUI";
import { SpriteBatch } from "../../lib/renderer/SpriteBatch";
import { UIElement } from "../../lib/ui/UIElement";

export class CardSlot extends UIElement {

    public slotIndex: number;
    
    public texture: Texture;

    public currentCard: CardUI | null = null;

    constructor(index: number, texture: Texture, width: number = 80, height: number = 120) {

        super();

        this.slotIndex = index;
        
        this.texture = texture;

        this.setSize(width, height);

        this.zIndex = 11; 

    }

    override draw(batch: SpriteBatch) {

        const w = this.width * this.scaleX;
        const h = this.height * this.scaleY;

        const left = this.x - w * 0.5;
        const top = this.y - h * 0.5;

        if (!this.currentCard || this.currentCard.isDragging) {
            this.drawRect(batch, left, top, w, h, 0.05, 0.05, 0.08, 0.8);
            this.drawRectOutline(batch, left, top, w, h, 2, 0.2, 0.2, 0.28, 0.7);
        }

    }

    private drawRect(batch: SpriteBatch, x: number, y: number, w: number, h: number, r: number, g: number, b: number, a: number): void {
        batch.draw(this.texture, x + w * 0.5, y + h * 0.5, w, h, 0, 0, 1, 1, 0, r, g, b, a);
    }

    private drawRectOutline(batch: SpriteBatch, x: number, y: number, w: number, h: number, thick: number, r: number, g: number, b: number, a: number): void {
        this.drawRect(batch, x, y, w, thick, r, g, b, a);
        this.drawRect(batch, x, y + h - thick, w, thick, r, g, b, a);
        this.drawRect(batch, x, y, thick, h, r, g, b, a);
        this.drawRect(batch, x + w - thick, y, thick, h, r, g, b, a);
    }

}