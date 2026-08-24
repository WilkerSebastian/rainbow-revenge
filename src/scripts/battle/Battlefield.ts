import type { Scene } from "../../lib/scene/Scene";
import type { Texture } from "../../lib/renderer/Texture";
import type { BitmapFont } from "../../lib/ui/BitmapFont";
import { Unit } from "./Units";
import type { UnitSide, UnitType } from "../../@types";

export class Battlefield {

    public units: Unit[] = [];

    constructor(
        private scene: Scene,
        private whiteTexture: Texture,
        private font: BitmapFont
    ) {}

    public spawnUnit(
        name: string,
        unitType: UnitType,
        side: UnitSide,
        slotIndex: number,
        maxHp: number,
        texture: Texture
    ): Unit {

        const unit = new Unit(name, unitType, side, slotIndex, maxHp, texture, this.whiteTexture, this.font);

        this.units.push(unit);

        this.scene.add(unit);

        return unit;

    }

    public getUnit(side: UnitSide, slotIndex: number): Unit | undefined {
        return this.units.find(u => u.side === side && u.slotIndex === slotIndex);
    }

    public getAliveUnits(side: UnitSide): Unit[] {

        const alive = this.units
            .filter(u => u.side === side && !u.isDead)
            .sort((a, b) => a.slotIndex - b.slotIndex);

        if (import.meta.env.DEV && alive.length === 0)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`Sem cartas ativas no campo(${side})`));

        return alive;

    }

    public getFrontUnit(side: UnitSide): Unit | null {

        const alive = this.getAliveUnits(side);

        return alive.length > 0 ? alive[0] : null;

    }

    public getFrontUnitOfType(side: UnitSide, type: UnitType): Unit | null {

        const alive = this.getAliveUnits(side).filter(u => u.unitType === type);

        return alive.length > 0 ? alive[0] : null;
        
    }

    public getBackUnit(side: UnitSide): Unit | null {

        const alive = this.getAliveUnits(side);

        return alive.length > 0 ? alive[alive.length - 1] : null;

    }

    public getMiddleUnit(side: UnitSide): Unit | null {

        const alive = this.getAliveUnits(side);

        if (alive.length === 0)
            return null;

        const midIndex = Math.floor((alive.length - 1) / 2);

        return alive[midIndex];

    }

    public getLowestHpUnit(side: UnitSide): Unit | null {

        const alive = this.getAliveUnits(side).filter(u => u.hp < u.maxHp);

        if (alive.length === 0)
            return null;

        return alive.reduce((lowest, current) =>
            current.hp < lowest.hp ? current : lowest
        );
        
    }

    public hasAliveUnit(side: UnitSide): boolean {
        return this.getAliveUnits(side).length > 0;
    }

    public hasAliveUnitOfType(side: UnitSide, type: UnitType): boolean {
        return this.units.some(u => u.side === side && u.unitType === type && !u.isDead);
    }

}