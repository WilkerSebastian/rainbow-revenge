import { Battlefield } from "../battle/Battlefield";
import { TargetResolver } from "../battle/TargetResolver";
import type { CardUI } from "../cards/CardUI";
import type { Unit } from "../battle/Units";
import { TimerManager } from "../../lib/time/TimeManager";
import type { CardDefinition, GameResult, TurnPhase, UnitSide } from "../../@types";
import { EnemyAI } from "../AI/EnemyAI";
import { playGameSound } from "../audio";

export class GameTurnManager {

    public currentPhase: TurnPhase = "player_action";
    public battlefield: Battlefield;
    public discardCount: number = 0;
    public nextTurnDrawBonus: number = 0;
    public lastDrawAmount: number = 1;
    public gameResult: GameResult = null;
    public turnNumber: number = 1;
    public enemyDamageBonus: number = 0;

    public onGameOver: ((result: GameResult) => void) | null = null;
    public onNewTurn: ((drawAmount: number) => void) | null = null;
    public onPhaseChange: ((phase: TurnPhase) => void) | null = null;
    public onEnemyAttack: ((targetName: string, damage: number) => void) | null = null;
    public onEnemyDiscard: (() => void) | null = null;
    public onEffectApplied: ((targetName: string, targetX: number, targetY: number, kind: string, amount: number) => void) | null = null;

    private timers = new TimerManager();
    private enemyAI: EnemyAI;

    private enemyDiscardBonus: number = 0;

    constructor(battlefield: Battlefield) {

        this.battlefield = battlefield;

        this.enemyAI = new EnemyAI(battlefield);

    }

    public update(dt: number): void {
        this.timers.update(dt);
    }

    public resetEnemyHand(): void {
        this.enemyAI.resetHand();
    }

    public drawEnemyInitialHand(count: number): void {
        this.enemyAI.drawCards(count);
    }

    public isUnitAliveForCard(cardDef: CardDefinition): boolean {
        return this.battlefield.hasAliveUnitOfType("ally", cardDef.owner);
    }

    public canPlayCard(cardDef: CardDefinition): boolean {

        if (this.currentPhase !== "player_action")
            return false;

        if (this.gameResult !== null)
            return false;

        if (!this.isUnitAliveForCard(cardDef))
            return false;

        const hasValidEffect = cardDef.effects.some(effect =>
            TargetResolver.hasValidTarget(this.battlefield, "ally", effect.target)
        );

        return hasValidEffect;

    }

    public playCard(card: CardUI): boolean {

        if (!this.canPlayCard(card.cardData))
            return false;

        playGameSound("play_card");

        const casterUnit = this.battlefield.getFrontUnitOfType("ally", card.cardData.owner);

        this.resolveCardEffects(card.cardData, "ally", casterUnit);

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Jogador jogou carta ${card.cardData.name}`));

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

        playGameSound("discard_card");

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Jogador descartou ${card.cardData.name}`));

        this.discardCount++;
        this.nextTurnDrawBonus = 1;

        this.setPhase("battle_resolution");

        this.timers.schedule(1.0, () => {
            this.executeEnemyTurn();
        });

        return true;

    }

    private resolveCardEffects(
        cardDef: CardDefinition,
        casterSide: UnitSide,
        casterUnit: Unit | null
    ): void {

        for (const effect of cardDef.effects) {

            const targets = TargetResolver.resolve(
                this.battlefield,
                casterSide,
                effect.target,
                casterUnit ?? undefined
            );

            for (const target of targets) {

                let amount = effect.amount;

                if (effect.kind === "damage" && casterSide === "enemy")
                    amount += this.enemyDamageBonus;

                if (effect.kind === "damage" && casterUnit)
                    amount += casterUnit.bonusDamage;

                switch (effect.kind) {

                    case "damage":

                        target.takeDamage(amount);

                        playGameSound("damage");

                        this.notifyEffect(target, effect.kind, amount);

                        if (import.meta.env.DEV)
                            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`${target.unitName} sofreu ${amount} dano (HP: ${target.hp}/${target.maxHp})`));
                        
                    break;

                    case "heal":

                        target.heal(amount);

                        playGameSound("heal");

                        this.notifyEffect(target, effect.kind, amount);

                        if (import.meta.env.DEV)
                            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`${target.unitName} recuperou ${amount} (HP: ${target.hp}/${target.maxHp})`));
                    
                    break;

                    case "shield":

                        target.addShield(amount);

                        this.notifyEffect(target, effect.kind, amount);

                        if (import.meta.env.DEV)
                            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`${target.unitName} ganhou ${amount} de shield (Shield: ${target.shield})`));

                        break;

                    case "poison":

                        target.applyPoison(amount, effect.duration ?? 1);

                        this.notifyEffect(target, effect.kind, amount);

                        if (import.meta.env.DEV)
                            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`${target.unitName} envenenado com ${amount} dano por ${effect.duration ?? 1} turns`));

                    break;

                }

            }

        }

    }

    private tickPoison(side: UnitSide): void {

        const units = this.battlefield.getAliveUnits(side);

        for (const unit of units) {

            if (!unit.isPoisoned)
                continue;

            const wasAlive = !unit.isDead;

            const poisonDamage = unit.tickPoison();

            playGameSound("damage");
            
            if (wasAlive && unit.isDead)
                playGameSound("death");

            this.notifyEffect(unit, "poison", poisonDamage);

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`${unit.unitName} sofreu ${poisonDamage} dano veneno (HP: ${unit.hp}/${unit.maxHp})`));

        }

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

        const unicornAlive = this.battlefield.hasAliveUnitOfType("ally", "unicorn");

        if (!unicornAlive) {

            this.endGame("defeat");

            return true;

        }

        return false;

    }

    private endGame(result: GameResult): void {

        this.gameResult = result;

        this.setPhase("game_over");

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Jogo encerrado ${result}`) );

        if (this.onGameOver)
            this.onGameOver(result);

    }

    private executeEnemyTurn(): void {

        if (this.gameResult !== null)
            return;

        this.setPhase("enemy_turn");

        this.tickPoison("enemy");

        if (this.checkGameEnd())
            return;

        this.enemyAI.drawCards(1 + (this.enemyDiscardBonus > 0 ? 1 : 0));

        this.enemyDiscardBonus = 0;

        const action = this.enemyAI.decideAction();

        if (!action) {

            this.timers.schedule(1.0, () => {
                this.startNewTurn();
            });

            return;

        }

        if (action.type === "play") {

            const casterUnit = this.battlefield.getFrontUnitOfType("enemy", action.card.owner);

            this.resolveCardEffects(action.card, "enemy", casterUnit);

            if (this.onEnemyAttack)
                this.onEnemyAttack(action.card.name, action.card.effects[0]?.amount ?? 0);

            if (this.checkGameEnd())
                return;

        } 
        else {

            this.enemyDiscardBonus = 1;

            if (this.onEnemyDiscard)
                this.onEnemyDiscard();

        }

        this.timers.schedule(1.0, () => {
            this.startNewTurn();
        });

    }

    public startNewTurn(): void {

        if (this.gameResult !== null)
            return;

        this.tickPoison("ally");

        if (this.checkGameEnd())
            return;

        this.turnNumber++;

        this.lastDrawAmount = 1 + this.nextTurnDrawBonus;

        this.nextTurnDrawBonus = 0;

        this.setPhase("player_action");

        playGameSound("turn_start");

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Turno ${this.turnNumber} iniciou. compra ${this.lastDrawAmount}`));

        if (this.onNewTurn)
            this.onNewTurn(this.lastDrawAmount);

    }

    private notifyEffect(target: Unit, kind: string, amount: number): void {

        if (this.onEffectApplied)
            this.onEffectApplied(target.unitName, target.x, target.y, kind, amount);
    
    }

}