import { GameObject } from "../../lib/gs/GameObject";
import type { SpriteBatch } from "../../lib/renderer/SpriteBatch";
import type { Texture } from "../../lib/renderer/Texture";
import type { BitmapFont } from "../../lib/ui/BitmapFont";

export type UnitSide = "ally" | "enemy";

export class Unit extends GameObject {

    public unitName: string;
    public side: UnitSide;
    public slotIndex: number;
    public maxHp: number;
    public hp: number;
    public shield: number = 0;

    public texture: Texture;
    private whiteTexture: Texture;
    private font: BitmapFont;

    private width: number
    private height: number

    constructor(
        unitName: string,
        side: UnitSide,
        slotIndex: number,
        maxHp: number,
        texture: Texture,
        whiteTexture: Texture,
        font: BitmapFont
    ) {

        super();

        this.unitName = unitName;
        this.side = side;
        this.slotIndex = slotIndex;
        this.maxHp = maxHp;
        this.hp = maxHp;
        this.texture = texture;
        this.whiteTexture = whiteTexture;
        this.font = font;

        this.width = 64;
        this.height = 80;

        this.updatePosition();

    }

    get isDead(): boolean {
        return this.hp <= 0;
    }

    override update(_dt: number): void {
        this.updatePosition();
    }

    public takeDamage(amount: number): void {

        let remaining = amount;

        if (this.shield > 0) {

            const shieldDamage = Math.min(this.shield, remaining);

            this.shield -= shieldDamage;

            remaining -= shieldDamage;

        }

        if (remaining > 0)
            this.hp -= remaining;

        if (this.hp <= 0)
            this.hp = 0;
            
    }

    public heal(amount: number): void {

        if (this.isDead)
            return;

        this.hp = Math.min(this.maxHp, this.hp + amount);
        
    }

    public updatePosition(): void {

        const camera = this.scene?.worldCamera;
        const direction = this.side === "ally" ? -1 : 1;

        if (!camera) {

            const spacing = 110;

            const baseOffset = 85;

            const distance = baseOffset + (this.slotIndex - 1) * spacing;

            this.x = direction * distance;
            this.y = -20;

            return;

        }

        const margin = 90;

        const maxDistance = Math.max(70, camera.width * 0.5 - margin);

        const baseOffset = Math.min(85, maxDistance * 0.35);

        const spacing = Math.min(110, Math.max(0, (maxDistance - baseOffset) / 2));

        const distance = baseOffset + (this.slotIndex - 1) * spacing;

        this.x = direction * distance;
        this.y = -camera.height * 0.05;

    }

    override draw(batch: SpriteBatch): void {

        const w = this.width;
        const h = this.height;

        const top = this.y - h * 0.5;

        const tintR = this.side === "ally" ? 0.25 : 0.85;
        const tintG = this.side === "ally" ? 0.65 : 0.25;
        const tintB = this.side === "ally" ? 0.90 : 0.25;

        batch.draw(
            this.texture,
            this.x, this.y,
            w, h,
            0, 0, 1, 1,
            0,
            tintR, tintG, tintB, 1.0
        );

        const hudY = top - 24;
        const barW = 64;
        const barH = 8;
        const barX = this.x - barW * 0.5;

        this.drawRect(batch, barX - 1, hudY - 1, barW + 2, barH + 2, 0.1, 0.1, 0.15, 0.9);
        this.drawRect(batch, barX, hudY, barW, barH, 0.2, 0.2, 0.25, 1.0);

        const hpRatio = Math.max(0, this.hp / this.maxHp);
        const fillW = barW * hpRatio;

        if (fillW > 0)
            this.drawRect(batch, barX, hudY, fillW, barH, 0.2, 0.8, 0.35, 1.0);

        this.font.draw(batch, `${this.hp}/${this.maxHp}`, this.x, hudY - 9, {
            scale: 0.42,
            align: "center",
            r: 1, g: 1, b: 1, a: 1
        });

        this.font.draw(batch, this.unitName, this.x, hudY - 21, {
            scale: 0.45,
            align: "center",
            r: 0.95, g: 0.95, b: 1.0, a: 1
        });

        if (this.shield > 0)
            this.font.draw(batch, `${this.shield}`, this.x, hudY + 11, {
                scale: 0.40,
                align: "center",
                r: 0.4, g: 0.75, b: 1.0, a: 1
            });

    }

    private drawRect(
        batch: SpriteBatch,
        x: number,
        y: number,
        w: number,
        h: number,
        r: number,
        g: number,
        b: number,
        a: number
    ): void {
        batch.draw(
            this.whiteTexture,
            x + w * 0.5,
            y + h * 0.5,
            w, h,
            0, 0, 1, 1,
            0,
            r, g, b, a
        );
    }

}