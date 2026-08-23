import { TimerManager } from "../../lib/time/TimeManager";
import { Battlefield } from "../battle/Battlefield";
import { CardData } from "../cards/CardData";
import { CardUI } from "../cards/CardUI";

export type TurnPhase = "player_action" | "battle_resolution" | "enemy_turn";

export class GameTurnManager {

    public currentPhase: TurnPhase = "player_action";
    public battlefield: Battlefield;
    public discardCount: number = 0;
    public nextTurnDrawBonus: number = 0;
    public lastDrawAmount: number = 1;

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

    public playCard(card: CardUI, targetX: number, targetY: number): boolean {

        if (this.currentPhase !== "player_action")
            return false;

        const canPlay = this.isUnitAliveForCard(card.cardData);

        if (!canPlay) {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`A tropa ${card.cardData.owner} está morta, carta só pode ser descartada`));

            return false;

        }

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Carta ${card.cardData.name} jogada nas coordenadas (${targetX}, ${targetY})`));
    
        this.advanceTurn();

        return true;
    
    }

    public discardCard(card: CardUI): boolean {

        if (this.currentPhase !== "player_action") 
            return false;

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Carta ${card.cardData.name} descartada`));

        this.discardCount++;
        this.nextTurnDrawBonus = 1;

        this.advanceTurn();

        return true
    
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

        this.currentPhase = "enemy_turn";

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Turno do Inimigo executando....`));

        this.timers.schedule(1.5, () => {
            this.startNewTurn();
        });

    }

    public startNewTurn(): void {

        this.lastDrawAmount = 1 + this.nextTurnDrawBonus;

        this.nextTurnDrawBonus = 0;

        this.currentPhase = "player_action";

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Novo turno do jogador iniciado`));

    }

}