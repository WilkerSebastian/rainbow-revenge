import type { Scene } from "../../lib/scene/Scene";
import type { Texture } from "../../lib/renderer/Texture";
import type { BitmapFont } from "../../lib/ui/BitmapFont";
import { Unit, UnitSide } from "./Units";

export class Battlefield {

    public units: Unit[] = [];

    constructor(
        private scene: Scene,
        private whiteTexture: Texture,
        private font: BitmapFont
    ) {}

    public spawnUnit(
        name: string,
        side: UnitSide,
        slotIndex: number,
        maxHp: number,
        texture: Texture
    ): Unit {

        const unit = new Unit(name, side, slotIndex, maxHp, texture, this.whiteTexture, this.font);
        this.units.push(unit);
        this.scene.add(unit);

        return unit;

    }

    public getUnit(side: UnitSide, slotIndex: number): Unit | undefined {
        return this.units.find(u => u.side === side && u.slotIndex === slotIndex);
    }

}