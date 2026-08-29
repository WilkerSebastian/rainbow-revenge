import type { Blessing, ClickRegion } from "../../@types";
import { createRect, pointInRect } from "../../lib/math/collision/Collision2D";
import type { SpriteBatch } from "../../lib/renderer/SpriteBatch";
import type { Texture } from "../../lib/renderer/Texture";
import { createWhiteTexture } from "../../lib/renderer/WhiteTexture";
import { Scene } from "../../lib/scene/Scene";
import type { BitmapFont } from "../../lib/ui/BitmapFont";
import { createCanvasFont } from "../../lib/ui/CanvasFont";
import { playGameSound } from "../audio";
import { UNIT_BASE_DATA } from "../data/UnitData";
import { BlessingSystem } from "../manager/BlessingManager";
import type { GameContext } from "../manager/GameContext";


export class BlessingScene extends Scene {

    private readonly context: GameContext;
    private readonly white: Texture;
    private readonly font: BitmapFont;
    private readonly blessing: Blessing;

    private phase: "show" | "choose" = "show";
    private clickRegions: ClickRegion[] = [];
    private transitionDelay: number = -1;

    constructor(width: number, height: number, gl: WebGL2RenderingContext, context: GameContext) {

        super(width, height);

        this.context = context;
        this.white = createWhiteTexture(gl);
        this.font = createCanvasFont(gl);
        this.blessing = BlessingSystem.generate(context.run);

    }

    protected override onUpdate(dt: number): void {

        if (this.transitionDelay >= 0) {

            this.transitionDelay -= dt;

            if (this.transitionDelay <= 0) 
                this.context.advanceToNextRound();

            return;

        }

        const input = this.input;

        if (!input || !input.isMouseJustPressed(0))
            return;

        for (const region of this.clickRegions) {

            if (!pointInRect(input.mouseX, input.mouseY, region.rect))
                continue;

            this.handleAction(region.action, region.index);

            return;

        }

    }

    private handleAction(action: string, index?: number): void {

        switch (action) {

            case "continue":

                if (this.blessing.needsChoice)
                    this.phase = "choose";
                
                else {

                    BlessingSystem.apply(this.blessing, this.context.run);

                    playGameSound("blessing");

                    this.transitionDelay = 0.5;

                }

                break;

            case "replace":

                if (index !== undefined) {

                    BlessingSystem.apply(this.blessing, this.context.run, index);

                    playGameSound("blessing");

                    this.transitionDelay = 0.5;

                }

                break;

            case "discard_blessing":

                this.transitionDelay = 0.5;

                break;

        }

    }

    protected override onDraw(batch: SpriteBatch): void {

        const w = this.uiCamera.width;
        const h = this.uiCamera.height;

        this.clickRegions = [];

        batch.begin(this.uiCamera);

        this.drawRect(batch, 0, 0, w, h, 0.05, 0.05, 0.10, 1.0);

        const round = this.context.run.currentRound;

        this.font.draw(batch, `ROUND ${round} COMPLETE`, w * 0.5, h * 0.15, {
            scale: 1.2,
            align: "center",
            r: 0.9, g: 0.85, b: 0.4, a: 1
        });

        this.font.draw(batch, "Blessing Received", w * 0.5, h * 0.28, {
            scale: 0.7,
            align: "center",
            r: 0.7, g: 0.7, b: 0.8, a: 1
        });

        this.font.draw(batch, this.blessing.title, w * 0.5, h * 0.38, {
            scale: 0.9,
            align: "center",
            r: 0.4, g: 0.85, b: 0.5, a: 1
        });

        this.font.draw(batch, this.blessing.description, w * 0.5, h * 0.46, {
            scale: 0.55,
            align: "center",
            r: 0.9, g: 0.9, b: 0.95, a: 1
        });

        if (this.phase === "show")
            this.drawButton(batch, w * 0.5, h * 0.70, 180, 44, "CONTINUE", "continue");
        
        else if (this.phase === "choose") {

            this.font.draw(batch, "Party is full. Choose a unit to replace:", w * 0.5, h * 0.55, {
                scale: 0.50,
                align: "center",
                r: 1, g: 0.7, b: 0.4, a: 1
            });

            this.drawPartyGrid(batch, w, h);

            this.drawButton(batch, w * 0.5, h * 0.90, 200, 40, "DISCARD BLESSING", "discard_blessing");

        }

        batch.end();

    }

    private drawPartyGrid(batch: SpriteBatch, screenW: number, screenH: number): void {

        const party = this.context.run.party;

        const cellW = 130;
        const cellH = 55;

        const gapX = 12;
        const gapY = 10;

        const cols = 3;

        const gridW = cols * cellW + (cols - 1) * gapX;

        const startX = screenW * 0.5 - gridW * 0.5;
        const startY = screenH * 0.60;

        for (let i = 0; i < party.length; i++) {

            const col = i % cols;
            const row = Math.floor(i / cols);

            const x = startX + col * (cellW + gapX);
            const y = startY + row * (cellH + gapY);

            const unit = party[i];
            const base = UNIT_BASE_DATA[unit.type];

            this.drawRect(batch, x, y, cellW, cellH, 0.15, 0.15, 0.22, 0.95);
            this.drawRectOutline(batch, x, y, cellW, cellH, 2, 0.35, 0.35, 0.5, 1.0);

            this.font.draw(batch, base.displayName, x + cellW * 0.5, y + 14, {
                scale: 0.42,
                align: "center",
                r: 0.9, g: 0.9, b: 1, a: 1
            });

            this.font.draw(batch, `HP: ${unit.currentHp}/${unit.maxHp}`, x + cellW * 0.5, y + 30, {
                scale: 0.35,
                align: "center",
                r: 0.5, g: 0.8, b: 0.5, a: 1
            });

            this.font.draw(batch, "REPLACE", x + cellW * 0.5, y + 43, {
                scale: 0.30,
                align: "center",
                r: 1, g: 0.5, b: 0.4, a: 1
            });

            this.clickRegions.push({
                rect: createRect(x, y, cellW, cellH),
                action: "replace",
                index: i
            });

        }

    }

    private drawButton(
        batch: SpriteBatch,
        centerX: number,
        centerY: number,
        width: number,
        height: number,
        label: string,
        action: string
    ): void {

        const x = centerX - width * 0.5;
        const y = centerY - height * 0.5;

        this.drawRect(batch, x, y, width, height, 0.18, 0.22, 0.30, 0.95);
        this.drawRectOutline(batch, x, y, width, height, 2, 0.4, 0.5, 0.7, 1.0);

        this.font.draw(batch, label, centerX, centerY - 6, {
            scale: 0.50,
            align: "center",
            r: 0.95, g: 0.95, b: 1, a: 1
        });

        this.clickRegions.push({
            rect: createRect(x, y, width, height),
            action
        });

    }

    private drawRect(batch: SpriteBatch, x: number, y: number, w: number, h: number, r: number, g: number, b: number, a: number): void {
        batch.draw(this.white, x + w * 0.5, y + h * 0.5, w, h, 0, 0, 1, 1, 0, r, g, b, a);
    }

    private drawRectOutline(batch: SpriteBatch, x: number, y: number, w: number, h: number, thick: number, r: number, g: number, b: number, a: number): void {
        
        this.drawRect(batch, x, y, w, thick, r, g, b, a);

        this.drawRect(batch, x, y + h - thick, w, thick, r, g, b, a);

        this.drawRect(batch, x, y, thick, h, r, g, b, a);

        this.drawRect(batch, x + w - thick, y, thick, h, r, g, b, a);

    }

}