import { UIElement } from "../../lib/ui/UIElement";
import type { SpriteBatch } from "../../lib/renderer/SpriteBatch";
import type { Texture } from "../../lib/renderer/Texture";
import type { BitmapFont } from "../../lib/ui/BitmapFont";

export type OverlayResult = "victory" | "defeat" | null;

export class GameOverlay extends UIElement {

    public result: OverlayResult = null;
    public turnNumber: number = 1;
    public phaseText: string = "YOUR TURN";

    private whiteTexture: Texture;
    private font: BitmapFont;
    private showGameOver = false;

    constructor(whiteTexture: Texture, font: BitmapFont) {
        
        super();
        
        this.whiteTexture = whiteTexture;
        
        this.font = font;
        
        this.setSize(1, 1);
        
        this.zIndex = 50;
        
        this.interactive = false;

    }

    public showResult(result: OverlayResult): void {
        
        this.result = result;
        
        this.showGameOver = true;
    
    }

    override draw(batch: SpriteBatch): void {
    
        const camera = this.scene?.uiCamera;
    
        if (!camera)
            return;

        const w = camera.width;
        const h = camera.height;

        this.setSize(w, h);
        this.x = w * 0.5;
        this.y = h * 0.5;

        if (!this.showGameOver) {
    
            this.font.draw(batch, `Turn ${this.turnNumber}`, 12, 16, {
                scale: 0.50,
                r: 0.7, g: 0.7, b: 0.8, a: 0.9
            });

            this.font.draw(batch, this.phaseText, w * 0.5, 16, {
                scale: 0.55,
                align: "center",
                r: 1, g: 0.9, b: 0.4, a: 1
            });

            return;
        }

        this.drawRect(batch, 0, 0, w, h, 0, 0, 0, 0.75);

        const isVictory = this.result === "victory";

        const titleR = isVictory ? 0.3 : 0.9;
        const titleG = isVictory ? 0.9 : 0.25;
        const titleB = isVictory ? 0.4 : 0.25;

        const title = isVictory ? "VICTORY" : "DEFEAT";
        
        const subtitle = isVictory ? "All enemies eliminated" : "YOU DIED";

        this.font.draw(batch, title, w * 0.5, h * 0.38, {
            scale: 1.8,
            align: "center",
            r: titleR, g: titleG, b: titleB, a: 1
        });

        this.font.draw(batch, subtitle, w * 0.5, h * 0.50, {
            scale: 0.60,
            align: "center",
            r: 0.85, g: 0.85, b: 0.9, a: 1
        });

        this.font.draw(batch, `Completed in ${this.turnNumber} turns`, w * 0.5, h * 0.58, {
            scale: 0.45,
            align: "center",
            r: 0.6, g: 0.6, b: 0.7, a: 1
        });

    }

    private drawRect(batch: SpriteBatch, x: number, y: number, w: number, h: number, r: number, g: number, b: number, a: number): void {
        batch.draw(this.whiteTexture, x + w * 0.5, y + h * 0.5, w, h, 0, 0, 1, 1, 0, r, g, b, a);
    }

}