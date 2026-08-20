import { UIElement } from "./UIElement";
import type { BitmapFont, TextAlign } from "./BitmapFont";
import type { SpriteBatch } from "../renderer/SpriteBatch";

export class UILabel extends UIElement {

    font: BitmapFont | null = null;
    text = "";
    fontScale = 1;
    textAlign: TextAlign = "left";

    r = 1;
    g = 1;
    b = 1;
    a = 1;

    constructor() {

        super();

        this.interactive = false;

    }

    setFont(font: BitmapFont): void {

        this.font = font;

        this.syncSize();

    }

    setText(text: string): void {

        this.text = text;

        this.syncSize();

    }

    setFontScale(scale: number): void {

        this.fontScale = scale;

        this.syncSize();

    }

    syncSize(): void {

        if (!this.font || this.text.length === 0) {

            this.width = 0;
            this.height = 0;

            return;

        }

        const size = this.font.measure(this.text, this.fontScale);

        this.width = size.width;
        this.height = size.height;

    }

    override draw(batch: SpriteBatch): void {

        if (!this.font || this.text.length === 0)
            return;

        const left = this.x - this.width * 0.5;
        const top = this.y - this.height * 0.5;

        let drawX = left;

        if (this.textAlign === "center") 
            drawX = this.x;

        else if (this.textAlign === "right")
            drawX = left + this.width;

        this.font.draw(batch, this.text, drawX, top, {
            scale: this.fontScale,
            align: this.textAlign,
            r: this.r,
            g: this.g,
            b: this.b,
            a: this.a,
        });

    }
    
}