import type { UnitType } from "../../@types";

export interface UnitBaseData {
    type: UnitType;
    displayName: string;
    baseHp: number;
    baseShield: number;
    exclusive: "ally" | "enemy" | null;
}

export const UNIT_BASE_DATA: Record<UnitType, UnitBaseData> = {
    warrior: {
        type: "warrior",
        displayName: "Warrior",
        baseHp: 32,
        baseShield: 0,
        exclusive: null
    },
    archer: {
        type: "archer",
        displayName: "Archer",
        baseHp: 24,
        baseShield: 0,
        exclusive: null
    },
    knight: {
        type: "knight",
        displayName: "Knight",
        baseHp: 40,
        baseShield: 6,
        exclusive: null
    },
    unicorn: {
        type: "unicorn",
        displayName: "Unicorn",
        baseHp: 25,
        baseShield: 0,
        exclusive: "ally"
    },
    boss: {
        type: "boss",
        displayName: "Boss",
        baseHp: 130,
        baseShield: 20,
        exclusive: "enemy"
    }
};

export const ALLY_OBTAINABLE_TYPES: UnitType[] = ["warrior", "archer", "knight"];

export const ENEMY_TYPES: UnitType[] = ["warrior", "archer", "knight"];

export const MAX_PARTY_SIZE = 6;

export const TOTAL_ROUNDS = 10;

export const UNIT_TYPE_PRIORITY: Record<UnitType, number> = {
    knight: 0,
    warrior: 1,
    archer: 2,
    unicorn: 3,
    boss: 4
};