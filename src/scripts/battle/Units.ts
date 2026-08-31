import type { UnitSide, UnitType } from "../../@types";
import { GameObject } from "../../lib/gs/GameObject";
import type { SpriteBatch } from "../../lib/renderer/SpriteBatch";
import type { Texture } from "../../lib/renderer/Texture";
import { Cooldown } from "../../lib/time/Cooldown";
import type { BitmapFont } from "../../lib/ui/BitmapFont";

export class Unit extends GameObject {

    public unitName: string;
    public unitType: UnitType;
    public side: UnitSide;
    public slotIndex: number;
    public maxHp: number;
    public hp: number;
    public shield: number = 0;
    public bonusDamage: number = 0;

    public texture: Texture;
    private whiteTexture: Texture;
    private font: BitmapFont;

    private displayHeight: number

    private flashCooldown = new Cooldown(0.3);
    private isFlashing = false;

    private poisonDamage: number = 0;
    private poisonDuration: number = 0;

    constructor(
        unitName: string,
        unitType: UnitType,
        side: UnitSide,
        slotIndex: number,
        maxHp: number,
        texture: Texture,
        whiteTexture: Texture,
        font: BitmapFont
    ) {

        super();

        this.unitName = unitName;
        this.unitType = unitType;
        this.side = side;
        this.slotIndex = slotIndex;
        this.maxHp = maxHp;
        this.hp = maxHp;
        this.texture = texture;
        this.whiteTexture = whiteTexture;
        this.font = font;

        this.displayHeight = 80;

        this.updatePosition();

    }

    get isDead(): boolean {
        return this.hp <= 0;
    }

    get isPoisoned(): boolean {
        return this.poisonDuration > 0;
    }

    override update(_dt: number): void {
        
        this.updatePosition();
    
        if (this.isFlashing) {

            this.flashCooldown.update(_dt);

            if (this.flashCooldown.isReady)
                this.isFlashing = false;

        }

    }

    public takeDamage(amount: number): void {

        let remaining = amount;

        const oldHp = this.hp;
        const oldShield = this.shield;

        if (this.shield > 0) {

            const shieldDamage = Math.min(this.shield, remaining);

            this.shield -= shieldDamage;

            remaining -= shieldDamage;

        }

        if (remaining > 0)
            this.hp -= remaining;

        if (this.hp <= 0)
            this.hp = 0;

        this.isFlashing = true;

        this.flashCooldown.trigger();

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => {

                const shieldLog = oldShield > 0 ? ` (shield: ${oldShield} -> ${this.shield})` : "";

                DebugLog.warn(`${this.unitName} sofreu ${amount} de dano: HP ${oldHp} -> ${this.hp}${shieldLog}`);

            });

        if (import.meta.env.DEV)
            if (this.hp <= 0 && oldHp > 0)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`${this.unitName} já está morta`));

    }

    public heal(amount: number): void {

        if (this.isDead)
            return;

        const oldHp = this.hp;

        this.hp = Math.min(this.maxHp, this.hp + amount);

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`${this.unitName} curado ${amount} HP: ${oldHp} -> ${this.hp}`));

    }

    public addShield(amount: number): void {
        this.shield += amount;
    }

    public applyPoison(damage: number, duration: number): void {
        
        this.poisonDamage = damage;
        
        this.poisonDuration = duration;

    }

    public tickPoison(): number {

        if (this.poisonDuration <= 0)
            return 0;

        this.poisonDuration--;

        this.takeDamage(this.poisonDamage);

        return this.poisonDamage;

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

        if (this.isDead) {

            this.drawDeadUnit(batch);

            return;

        }

        const texAspect = this.texture.width / this.texture.height;

        const h = this.displayHeight;
        const w = h * texAspect;

        const top = this.y - h * 0.5;

        const tintR = this.side === "ally" ? 0.25 : 0.85;
        const tintG = this.side === "ally" ? 0.65 : 0.25;
        const tintB = this.side === "ally" ? 0.90 : 0.25;

        const flashValue = this.isFlashing ? 1.0 : 0.0;

        batch.draw(
            this.texture,
            this.x, this.y,
            w, h,
            0, 0, 1, 1,
            0,
            tintR, tintG, tintB, 1.0,
            flashValue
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

        if (this.isPoisoned)
            this.font.draw(batch, `PSN ${this.poisonDamage}x${this.poisonDuration}`, this.x, hudY + 23, {
                scale: 0.35,
                align: "center",
                r: 0.6, g: 0.2, b: 0.8, a: 1
            });

    }

    private drawDeadUnit(batch: SpriteBatch): void {

        const texAspect = this.texture.width / this.texture.height;

        const h = this.displayHeight;
        const w = h * texAspect;

        const top = this.y - h * 0.5;

        batch.draw(
            this.texture,
            this.x, this.y,
            w, h,
            0, 0, 1, 1,
            0,
            0.15, 0.15, 0.15, 0.3
        );

        this.font.draw(batch, "DEAD", this.x, top - 12, {
            scale: 0.40,
            align: "center",
            r: 0.6, g: 0.2, b: 0.2, a: 0.8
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