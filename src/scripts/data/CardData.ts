import type { CardColor, CardDefinition, CardRarity, UnitType } from "../../@types";

export const RARITY_WEIGHTS: Record<CardRarity, number> = {
    common: 70,
    rare: 25,
    epic: 5
};

export const UNIT_THEME_COLORS: Record<UnitType, CardColor> = {
    warrior: { r: 0.85, g: 0.28, b: 0.28 },
    archer: { r: 0.28, g: 0.80, b: 0.40 },
    knight: { r: 0.75, g: 0.60, b: 0.25 },
    unicorn: { r: 0.35, g: 0.70, b: 0.95 },
    boss: { r: 0.60, g: 0.20, b: 0.60 }
};

export const CARD_DEFINITIONS: CardDefinition[] = [
    {
        id: "warrior_slash",
        name: "Slash",
        owner: "warrior",
        rarity: "common",
        rangeLabel: "Melee",
        description: "Deal 8 damage to the front enemy.",
        effects: [{ kind: "damage", amount: 8, target: "enemy_front" }]
    },
    {
        id: "warrior_bash",
        name: "Bash",
        owner: "warrior",
        rarity: "common",
        rangeLabel: "Melee",
        description: "Deal 6 damage to the front enemy.",
        effects: [{ kind: "damage", amount: 6, target: "enemy_front" }]
    },
    {
        id: "warrior_whirlwind",
        name: "Whirlwind",
        owner: "warrior",
        rarity: "rare",
        rangeLabel: "Melee",
        description: "Deal 5 damage to all enemies.",
        effects: [{ kind: "damage", amount: 5, target: "all_enemies" }]
    },
    {
        id: "warrior_execute",
        name: "Execute",
        owner: "warrior",
        rarity: "epic",
        rangeLabel: "Melee",
        description: "Deal 14 damage to the front enemy.",
        effects: [{ kind: "damage", amount: 14, target: "enemy_front" }]
    },
    {
        id: "archer_quick_shot",
        name: "Quick Shot",
        owner: "archer",
        rarity: "common",
        rangeLabel: "Ranged",
        description: "Deal 6 damage to the back enemy.",
        effects: [{ kind: "damage", amount: 6, target: "enemy_back" }]
    },
    {
        id: "archer_aimed_shot",
        name: "Aimed Shot",
        owner: "archer",
        rarity: "common",
        rangeLabel: "Ranged",
        description: "Deal 7 damage to the middle enemy.",
        effects: [{ kind: "damage", amount: 7, target: "enemy_middle" }]
    },
    {
        id: "archer_arrow_rain",
        name: "Arrow Rain",
        owner: "archer",
        rarity: "rare",
        rangeLabel: "Ranged",
        description: "Deal 4 damage to all enemies.",
        effects: [{ kind: "damage", amount: 4, target: "all_enemies" }]
    },
    {
        id: "archer_sniper_shot",
        name: "Sniper Shot",
        owner: "archer",
        rarity: "epic",
        rangeLabel: "Ranged",
        description: "Deal 12 damage to the back enemy.",
        effects: [{ kind: "damage", amount: 12, target: "enemy_back" }]
    },
    {
        id: "knight_shield_bash",
        name: "Shield Bash",
        owner: "knight",
        rarity: "common",
        rangeLabel: "Melee",
        description: "Deal 5 damage to the front enemy.",
        effects: [{ kind: "damage", amount: 5, target: "enemy_front" }]
    },
    {
        id: "knight_guard",
        name: "Guard",
        owner: "knight",
        rarity: "common",
        rangeLabel: "Defense",
        description: "Gain 5 shield.",
        effects: [{ kind: "shield", amount: 5, target: "self" }]
    },
    {
        id: "knight_bulwark",
        name: "Bulwark",
        owner: "knight",
        rarity: "rare",
        rangeLabel: "Defense",
        description: "Gain 8 shield.",
        effects: [{ kind: "shield", amount: 8, target: "self" }]
    },
    {
        id: "knight_fortress",
        name: "Fortress",
        owner: "knight",
        rarity: "epic",
        rangeLabel: "Defense",
        description: "Gain 12 shield and heal 4.",
        effects: [
            { kind: "shield", amount: 12, target: "self" },
            { kind: "heal", amount: 4, target: "self" }
        ]
    },
    {
        id: "unicorn_light_spark",
        name: "Light Spark",
        owner: "unicorn",
        rarity: "common",
        rangeLabel: "Magic",
        description: "Deal 5 damage to the front enemy.",
        effects: [{ kind: "damage", amount: 5, target: "enemy_front" }]
    },
    {
        id: "unicorn_heal",
        name: "Heal",
        owner: "unicorn",
        rarity: "common",
        rangeLabel: "Support",
        description: "Heal 6 HP on the lowest HP ally.",
        effects: [{ kind: "heal", amount: 6, target: "ally_lowest_hp" }]
    },
    {
        id: "unicorn_blessing_shield",
        name: "Blessing Shield",
        owner: "unicorn",
        rarity: "rare",
        rangeLabel: "Support",
        description: "Give 5 shield to the lowest HP ally.",
        effects: [{ kind: "shield", amount: 5, target: "ally_lowest_hp" }]
    },
    {
        id: "unicorn_radiance",
        name: "Radiance",
        owner: "unicorn",
        rarity: "epic",
        rangeLabel: "Support",
        description: "Heal 5 HP on all allies.",
        effects: [{ kind: "heal", amount: 5, target: "all_allies" }]
    },
    {
        id: "boss_magic_lance",
        name: "Magic Lance",
        owner: "boss",
        rarity: "common",
        rangeLabel: "Boss",
        description: "Deal 9 damage and apply poison.",
        effects: [
            { kind: "damage", amount: 9, target: "enemy_front" },
            { kind: "poison", amount: 2, target: "enemy_front", duration: 2 }
        ]
    },
    {
        id: "boss_sweep",
        name: "Sweep",
        owner: "boss",
        rarity: "common",
        rangeLabel: "Boss",
        description: "Deal 5 damage to all enemies.",
        effects: [{ kind: "damage", amount: 5, target: "all_enemies" }]
    },
    {
        id: "boss_dark_shield",
        name: "Dark Shield",
        owner: "boss",
        rarity: "rare",
        rangeLabel: "Boss",
        description: "Gain 12 shield.",
        effects: [{ kind: "shield", amount: 12, target: "self" }]
    },
    {
        id: "boss_drain",
        name: "Drain",
        owner: "boss",
        rarity: "epic",
        rangeLabel: "Boss",
        description: "Deal 8 damage and heal 8.",
        effects: [
            { kind: "damage", amount: 8, target: "enemy_front" },
            { kind: "heal", amount: 8, target: "self" }
        ]
    }
];