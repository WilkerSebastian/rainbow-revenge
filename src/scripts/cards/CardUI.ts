import { UIElement } from "../../lib/ui/UIElement";
import type { SpriteBatch } from "../../lib/renderer/SpriteBatch";
import type { Texture } from "../../lib/renderer/Texture";
import type { BitmapFont } from "../../lib/ui/BitmapFont";
import type { CardSlot } from "./CardSlot";
import { UNIT_THEME_COLORS } from "./CardData";
import type { CardData } from './CardData'

export class CardUI extends UIElement {

    public cardData: CardData;
    public font: BitmapFont;
    public whiteTexture: Texture;
    public slot: CardSlot | null = null;

    public isDragging = false;
    public canBePlayed = true;

    private currentHoverOffset = 0;
    private targetHoverOffset = 0;
    private currentScale = 1.0;
    private targetScale = 1.0;

    public onDragStart?: (card: CardUI) => void;
    public onDragEnd?: (card: CardUI, targetX: number, targetY: number) => void;

    constructor(
        cardData: CardData,
        font: BitmapFont,
        whiteTexture: Texture,
        width: number = 80,
        height: number = 120
    ) {

        super();

        this.cardData = cardData;

        this.font = font;

        this.whiteTexture = whiteTexture;

        this.setSize(width, height);

        this.zIndex = 20;

    }

    protected override onUpdate(dt: number): void {

        const input = this.scene?.input;

        if (input && this.pressed && !this.isDragging) {

            this.isDragging = true;

            this.zIndex = 100;

            if (this.onDragStart) 
                this.onDragStart(this);

        }

        if (this.isDragging) {

            if (input && input.isMouseDown(0)) {
                this.x = input.mouseX;
                this.y = input.mouseY;
            } 
            else {

                this.isDragging = false;
                this.zIndex = 20;

                if (this.onDragEnd && input) 
                    this.onDragEnd(this, input.mouseX, input.mouseY);

            }

        }
        else if (this.slot) {
            
            if (this.hovered) {

                this.targetHoverOffset = -18;
                
                this.targetScale = 1.08;

                this.zIndex = 25;

            }
            else {

                this.targetHoverOffset = 0;

                this.targetScale = 1.0;

                this.zIndex = 20;

            }

            const speed = 16 * dt;

            this.currentHoverOffset += (this.targetHoverOffset - this.currentHoverOffset) * speed;
            this.currentScale += (this.targetScale - this.currentScale) * speed;

            this.x = this.slot.x;
            this.y = this.slot.y + this.currentHoverOffset;

            this.scaleX = this.currentScale;
            this.scaleY = this.currentScale;

        }

    }

    override draw(batch: SpriteBatch): void {

        const w = this.width * this.scaleX;
        const h = this.height * this.scaleY;
        
        const left = this.x - w * 0.5;
        const top = this.y - h * 0.5;

        const theme = UNIT_THEME_COLORS[this.cardData.owner];

        this.drawRect(batch, left + 3, top + 5, w, h, 0, 0, 0, 0.45);

        this.drawRect(batch, left, top, w, h, theme.r, theme.g, theme.b, 1.0);

        const bThick = 2.5 * this.scaleX;

        const innerX = left + bThick;
        const innerY = top + bThick;

        const innerW = w - (bThick * 2);
        const innerH = h - (bThick * 2);

        this.drawRect(batch, innerX, innerY, innerW, innerH, 0.11, 0.12, 0.16, 1.0);

        if (!this.canBePlayed)
            this.drawRect(batch, innerX, innerY, innerW, innerH, 0.5, 0.1, 0.1, 0.55);

        const headerH = 18 * this.scaleY;

        this.drawRect(batch, innerX, innerY, innerW, headerH, theme.r * 0.35, theme.g * 0.35, theme.b * 0.35, 1.0);

        this.font.draw(batch, this.cardData.name, innerX + 3, innerY + 2, {
            scale: 0.50 * this.scaleX,
            r: 1, g: 1, b: 1, a: 1
        });

        const artY = innerY + headerH + (3 * this.scaleY);
        const artH = 36 * this.scaleY;
        const artW = innerW - (6 * this.scaleX);
        const artX = innerX + (3 * this.scaleX);

        if (this.cardData.illustration)
            batch.draw(this.cardData.illustration, artX + artW * 0.5, artY + artH * 0.5, artW, artH);

        else
            this.drawRect(batch, artX, artY, artW, artH, theme.r * 0.2, theme.g * 0.2, theme.b * 0.2, 0.9);

        const badgeY = artY + artH + (3 * this.scaleY);

        const badgeH = 12 * this.scaleY;

        this.drawRect(batch, artX, badgeY, artW, badgeH, 0.07, 0.08, 0.10, 0.95);

        this.font.draw(batch, this.cardData.range.toUpperCase(), artX + (artW * 0.5), badgeY + 1, {
            scale: 0.42 * this.scaleX,
            align: "center",
            r: 0.85, g: 0.85, b: 0.9, a: 1
        });

        const descY = badgeY + badgeH + (3 * this.scaleY);

        const descLines = this.wrapText(this.cardData.description, 13);

        for (let i = 0; i < descLines.length; i++)
            this.font.draw(
                batch,
                descLines[i], 
                innerX + (4 * this.scaleX), descY + (i * 9 * this.scaleY),
                {
                    scale: 0.40 * this.scaleX,
                    r: 0.9, g: 0.9, b: 0.95, a: 0.95 
                }
            );

        if (!this.canBePlayed) {

            this.font.draw(batch, "UNIT DEAD", innerX + (innerW * 0.5), innerY + (innerH * 0.45), {
                scale: 0.48 * this.scaleX,
                align: "center",
                r: 1, g: 0.8, b: 0.8, a: 1
            });

            this.font.draw(batch, "DISCARD ONLY", innerX + (innerW * 0.5), innerY + (innerH * 0.60), {
                scale: 0.40 * this.scaleX,
                align: "center",
                r: 1, g: 0.4, b: 0.4, a: 1
            });
            
        }

    }

    private drawRect(batch: SpriteBatch, x: number, y: number, w: number, h: number, r: number, g: number, b: number, a: number): void {
        batch.draw(this.whiteTexture, x + w * 0.5, y + h * 0.5, w, h, 0, 0, 1, 1, 0, r, g, b, a);
    }

    private wrapText(text: string, maxCharsPerLine: number): string[] {

        const words = text.split(" ");

        const lines: string[] = [];
        
        let currentLine = "";
        
        for (const word of words) {

            if ((currentLine + word).length <= maxCharsPerLine)
                currentLine += (currentLine.length === 0 ? "" : " ") + word;
            
            else {

                if (currentLine.length > 0) 
                    lines.push(currentLine);

                currentLine = word;
        
            }

        }

        if (currentLine.length > 0) 
            lines.push(currentLine);

        return lines;

    }

}