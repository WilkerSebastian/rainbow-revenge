import { TimerManager } from "../../lib/time/TimeManager";
import { Battlefield } from "../battle/Battlefield";
import { TargetResolver } from "../battle/TargetResolver";
import { CardData } from "../cards/CardData";
import { CardUI } from "../cards/CardUI";

export type TurnPhase =
    | "player_action"
    | "battle_resolution"
    | "enemy_turn"
    | "game_over";

export type GameResult = "victory" | "defeat" | null;

export class GameTurnManager {

    public currentPhase: TurnPhase = "player_action";
    public battlefield: Battlefield;
    public discardCount: number = 0;
    public nextTurnDrawBonus: number = 0;
    public lastDrawAmount: number = 1;
    public gameResult: GameResult = null;
    public turnNumber: number = 1;

    public onGameOver: ((result: GameResult) => void) | null = null;
    public onNewTurn: ((drawAmount: number) => void) | null = null;
    public onEnemyAttack: ((targetName: string, damage: number) => void) | null = null;

    private timers = new TimerManager();

    constructor(battlefield: Battlefield) {
        this.battlefield = battlefield;
    }

    public update(dt: number): void {
        this.timers.update(dt);
    }

    public isUnitAliveForCard(cardData: CardData): boolean {

        const slotMap: Record<string, number> = {
            warrior: 1,
            archer: 2,
            unicorn: 3
        };

        const slotIndex = slotMap[cardData.owner];

        if (slotIndex === undefined)
            return false;

        const unit = this.battlefield.getUnit("ally", slotIndex);

        return unit !== undefined && unit.hp > 0;

    }

    public canPlayCard(cardData: CardData): boolean {

        if (this.currentPhase !== "player_action")
            return false;

        if (this.gameResult !== null)
            return false;

        if (!this.isUnitAliveForCard(cardData))
            return false;

        const effect = cardData.effect;

        if (!TargetResolver.hasValidTarget(this.battlefield, "ally", effect.target))
            return false;

        return true;

    }

    public playCard(card: CardUI): boolean {

        if (!this.canPlayCard(card.cardData))
            return false;

        const effect = card.cardData.effect;
        const target = TargetResolver.resolve(this.battlefield, "ally", effect.target);

        if (!target)
            return false;

        if (effect.type === "damage")
            target.takeDamage(effect.amount);

        else if (effect.type === "heal")
            target.heal(effect.amount);

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Carta ${card.cardData.name} -> ${target.unitName} (${effect.type} ${effect.amount})`));

        if (this.checkGameEnd())
            return true;

        this.advanceTurn();

        return true;

    }

    public discardCard(card: CardUI): boolean {

        if (this.currentPhase !== "player_action")
            return false;

        if (this.gameResult !== null)
            return false;

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Carta ${card.cardData.name} descartada`));

        this.discardCount++;
        this.nextTurnDrawBonus = 1;

        this.advanceTurn();

        return true

    }

    private checkGameEnd(): boolean {

        if (!this.battlefield.hasAliveUnit("enemy")) {

            this.endGame("victory");

            return true;

        }

        const unicorn = this.battlefield.getUnit("ally", 3);

        if (unicorn && unicorn.isDead) {

            this.endGame("defeat");

            return true;

        }

        return false;

    }

    private endGame(result: GameResult): void {
    
        this.gameResult = result;

        this.currentPhase = "game_over";

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Fim de jogo ${result}`));

        if (this.onGameOver)
            this.onGameOver(result);
    
    }

    private advanceTurn(): void {

        this.currentPhase = "battle_resolution";

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Iniciando fase de resolução da batalha...`));

        this.timers.schedule(1.5, () => {
            this.executeEnemyTurn();
        });

    }

    private executeEnemyTurn(): void {

        if (this.gameResult !== null)
            return;

        this.currentPhase = "enemy_turn";

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Turno do Inimigo executando....`));

        const target = TargetResolver.resolve(this.battlefield, "enemy", "enemy_front");

        if (target) {

            const damage = 6;

            target.takeDamage(damage);

            if (this.onEnemyAttack)
                this.onEnemyAttack(target.unitName, damage);

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Ataque inimigo ${target.unitName} com dano ${damage}`));

            if (this.checkGameEnd())
                return;

        }

        this.timers.schedule(1.5, () => {
            this.startNewTurn();
        });

    }

    public startNewTurn(): void {

        if (this.gameResult !== null)
            return;

        this.turnNumber++;

        this.lastDrawAmount = 1 + this.nextTurnDrawBonus;

        this.nextTurnDrawBonus = 0;

        this.currentPhase = "player_action";

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Novo turno ${this.turnNumber} do jogador iniciado`));

    }

}