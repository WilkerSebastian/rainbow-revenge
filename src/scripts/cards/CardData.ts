import type { Texture } from "../../lib/renderer/Texture";

export type UnitOwner = "warrior" | "archer" | "unicorn";
export type CardRange = "Melee" | "Range" | "Support" | "Global";

export type TargetRule =
    | "enemy_front"
    | "enemy_back"
    | "enemy_middle"
    | "ally_lowest_hp";

export interface CardColor {
    r: number;
    g: number;
    b: number;
}

export const UNIT_THEME_COLORS: Record<UnitOwner, CardColor> = {
    warrior: { r: 0.85, g: 0.28, b: 0.28 },
    archer: { r: 0.28, g: 0.80, b: 0.40 },
    unicorn: { r: 0.35, g: 0.70, b: 0.95 },
};

export interface CardData {
    id: string;
    name: string;
    owner: UnitOwner;
    range: CardRange;
    description: string;
    cost?: number;
    illustration?: Texture;
    effect: CardEffect;
}

export interface CardEffect {
    type: "damage" | "heal";
    amount: number;
    target: TargetRule;
}