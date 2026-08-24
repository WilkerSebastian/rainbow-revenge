import { TimerManager } from "../../lib/time/TimeManager";
import { EnemyAI } from "../AI/EnemyAI";
import { Battlefield } from "../battle/Battlefield";
import { TargetResolver } from "../battle/TargetResolver";
import type { CardData } from "../cards/CardData";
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
    public onPhaseChange: ((phase: TurnPhase) => void) | null = null;
    public onEnemyDiscard: (() => void) | null = null;

    private timers = new TimerManager();

    private enemyAI: EnemyAI;

    constructor(battlefield: Battlefield) {

        this.battlefield = battlefield;
    
        this.enemyAI = new EnemyAI(battlefield);
        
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

        return unit !== undefined && !unit.isDead;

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

        if (!this.canPlayCard(card.cardData)) {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`Tentativa uso carta invalida ${card.cardData.name}`));

            return false;

        }

        const effect = card.cardData.effect;
        const target = TargetResolver.resolve(this.battlefield, "ally", effect.target);

        if (!target) { 

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`Nenhum alvo válido para a carta ${card.cardData.name}`));

            return false;

        }

        if (effect.type === "damage") {
            
            target.takeDamage(effect.amount);

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Jogador usou ${card.cardData.name} com dano ${effect.amount} contra ${target.unitName} (HP: ${target.hp}/${target.maxHp})`));

        }
        else if (effect.type === "heal") {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Jogador usou ${card.cardData.name} que cura ${effect.amount} HP para ${target.unitName} (HP: ${target.hp}/${target.maxHp})`));

            target.heal(effect.amount);

        }

        if (this.checkGameEnd())
            return true;

        this.setPhase("battle_resolution");

        this.timers.schedule(1.0, () => {
            this.executeEnemyTurn();
        });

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

        this.setPhase("battle_resolution");

        this.timers.schedule(1.0, () => {
            this.executeEnemyTurn();
        });

        return true

    }

    private setPhase(phase: TurnPhase): void {

        this.currentPhase = phase;

        if (this.onPhaseChange)
            this.onPhaseChange(phase);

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

        this.setPhase("game_over");

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Fim de jogo ${result}`));

        if (this.onGameOver)
            this.onGameOver(result);
    
    }

    private executeEnemyTurn(): void {

        if (this.gameResult !== null)
            return;

        this.setPhase("enemy_turn");

        this.enemyAI.drawCards(1);

        const action = this.enemyAI.decideAction();

        if (!action) {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`O inimigo não tem cartas na mão`));

            this.timers.schedule(1.0, () => {
                this.startNewTurn();
            });

            return;

        }

        if (action.type === "play") {

            const card = action.card;

            const effect = card.effect;

            const target = TargetResolver.resolve(this.battlefield, "enemy", effect.target);

            if (target) {
                
                if (effect.type === "damage")
                    target.takeDamage(effect.amount);

                else if (effect.type === "heal")
                    target.heal(effect.amount);

                if (this.onEnemyAttack)
                    this.onEnemyAttack(target.unitName, effect.amount);

                if (import.meta.env.DEV)
                    import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`${card.name} atacou ${target.unitName} com ${effect.type} ${effect.amount}`));

                if (this.checkGameEnd())
                    return;

            }

        } 
        else if (this.onEnemyDiscard)
            this.onEnemyDiscard();

        this.timers.schedule(1.0, () => {
            this.startNewTurn();
        });

    }

    public startNewTurn(): void {

        if (this.gameResult !== null)
            return;

        this.turnNumber++;

        this.lastDrawAmount = 1 + this.nextTurnDrawBonus;

        this.nextTurnDrawBonus = 0;

        this.setPhase("player_action");

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Novo turno ${this.turnNumber} do jogador iniciado`));

        if (this.onNewTurn)
            this.onNewTurn(this.lastDrawAmount);

    }

}