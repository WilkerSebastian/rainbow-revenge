export type UnitType = "warrior" | "archer" | "knight" | "unicorn" | "boss";
export type UnitSide = "ally" | "enemy";
export type CardRarity = "common" | "rare" | "epic";

export type TargetRule =
    | "enemy_front"
    | "enemy_back"
    | "enemy_middle"
    | "all_enemies"
    | "ally_front"
    | "ally_lowest_hp"
    | "all_allies"
    | "self";

export type EffectKind = "damage" | "heal" | "shield" | "poison";

export type TurnPhase =
    | "player_action"
    | "battle_resolution"
    | "enemy_turn"
    | "game_over";

export type OverlayResult = "victory" | "defeat" | null;

export type GameResult = "victory" | "defeat" | null;

export interface CardBarConfig {
    cardWidth?: number;
    cardHeight?: number;
    gap?: number;
    paddingX?: number;
    paddingY?: number;
}

export interface CardColor {
    r: number;
    g: number;
    b: number;
}

export interface PartyUnit {
    type: UnitType;
    currentHp: number;
    maxHp: number;
    baseShield: number;
    bonusDamage: number;
    bonusShield: number;
}

export interface RoundConfig {
    round: number;
    enemyCount: number;
    baseHp: number;
    baseDamage: number;
    baseShield: number;
    isBossRound: boolean;
    allowedEnemyTypes: UnitType[];
}

export type UnitType = "warrior" | "archer" | "knight" | "unicorn" | "boss";
export type UnitSide = "ally" | "enemy";
export type CardRarity = "common" | "rare" | "epic";

export interface CardEffect {
    kind: EffectKind;
    amount: number;
    target: TargetRule;
    duration?: number;
}

export interface CardDefinition {
    id: string;
    name: string;
    owner: UnitType;
    rarity: CardRarity;
    rangeLabel: string;
    description: string;
    effects: CardEffect[];
}

export type BlessingType = "new_troop" | "troop_improvement" | "heal_all";
export type ImprovementType = "max_hp" | "damage" | "shield";

export interface Blessing {
    type: BlessingType;
    title: string;
    description: string;
    needsChoice: boolean;
    newTroopType?: UnitType;
    targetUnitType?: UnitType;
    improvementType?: ImprovementType;
}

export interface ClickRegion {
    rect: Rect;
    action: string;
    index?: number;
}

export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export type FloatingTextType = "damage" | "heal" | "shield" | "poison";

export type OscillatorType = "sine" | "square" | "sawtooth" | "triangle";

export interface SoundLayer {
    type: OscillatorType;
    frequency: number;
    frequencyEnd?: number;
    delay?: number;
    duration?: number;
    volume: number;
    volumeEnd?: number;
}

export interface SoundDefinition {
    duration: number;
    layers: SoundLayer[];
}

export type GameSoundName =
    | "play_card"
    | "discard_card"
    | "damage"
    | "heal"
    | "death"
    | "blessing"
    | "turn_start";

export interface PaletteSpriteData {
    width: number;
    height: number;
    pixels: number[];
}

export type PaletteEntry = [number, number, number, number];
export type Palette = PaletteEntry[];