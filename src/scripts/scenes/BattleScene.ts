import { Scene } from "../../lib/scene/Scene";
import { createWhiteTexture } from "../../lib/renderer/WhiteTexture";
import { createCanvasFont } from "../../lib/ui/CanvasFont";
import { Battlefield } from "../battle/Battlefield";
import { CardBar } from "../cards/CardBar";
import { DiscardZone } from "../cards/DiscardZone";
import { GameTurnManager } from "../manager/GameTurnManager";
import type { GameResult, TurnPhase } from "../manager/GameTurnManager"
import type { CardUI } from "../cards/CardUI";
import { generateCardForType, getAliveUnitTypes } from "../cards/CardFactory";
import { GameOverlay } from "../ui/GameOverlay";

export class BattleScene extends Scene {

    private readonly battlefield: Battlefield;
    private readonly turnManager: GameTurnManager;
    private readonly cardBar: CardBar;
    private readonly discardZone: DiscardZone;
    private readonly overlay: GameOverlay;

    constructor(width: number, height: number, gl: WebGL2RenderingContext) {

        super(width, height);

        const white = createWhiteTexture(gl);
        const font = createCanvasFont(gl);

        this.battlefield = new Battlefield(this, white, font);
        this.turnManager = new GameTurnManager(this.battlefield);

        this.battlefield.spawnUnit("Warrior", "ally", 1, 30, white);
        this.battlefield.spawnUnit("Ranger", "ally", 2, 22, white);
        this.battlefield.spawnUnit("Unicorn", "ally", 3, 25, white);

        const boss = this.battlefield.spawnUnit("Knight", "enemy", 3, 50, white);
        boss.shield = 10;

        this.battlefield.spawnUnit("Warrior", "enemy", 2, 20, white);
        this.battlefield.spawnUnit("Warrior", "enemy", 1, 35, white);

        this.cardBar = new CardBar(white, font, {
            cardWidth: 100,
            cardHeight: 180,
            gap: 16
        });

        this.addUI(this.cardBar);

        this.discardZone = new DiscardZone(white, font, 130, 110);
        this.discardZone.anchor("bottom-right", -20, -12);

        this.addUI(this.discardZone);

        this.overlay = new GameOverlay(white, font);
        this.addUI(this.overlay);

        this.turnManager.onGameOver = (result: GameResult) => {
            this.handleGameOver(result);
        };

        this.turnManager.onNewTurn = (drawAmount: number) => {

            this.drawCards(drawAmount);

            this.syncCardPlayability();

        };

        this.turnManager.onPhaseChange = (phase: TurnPhase) => {
            this.updatePhaseDisplay(phase);
        };

        this.turnManager.onEnemyAttack = (targetName: string, damage: number) => {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Inimigo atacou ${targetName} com dano(${damage})`));
        
        };

        this.turnManager.onEnemyDiscard = () => {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Inimigo Descartou carta`));
        
        };

        const cardOne = this.cardBar.setCard(0, {
            id: "c1",
            name: "Slash",
            owner: "warrior",
            range: "Melee",
            description: "Deal 8 damage to the front.",
            effect: {
                type: "damage",
                amount: 8,
                target: "enemy_front"
            }
        });

        const cardTwo = this.cardBar.setCard(1, {
            id: "c2",
            name: "Arrow",
            owner: "archer",
            range: "Range",
            description: "Deal 6 ranged damage.",
            effect: {
                type: "damage",
                amount: 6,
                target: "enemy_back"
            }
        });

        const cardThree = this.cardBar.setCard(2, {
            id: "c3",
            name: "Healing",
            owner: "unicorn",
            range: "Support",
            description: "Restore 5 health to an ally.",
            effect: {
                type: "heal",
                amount: 5,
                target: "ally_lowest_hp"
            }
        });

        if (cardOne)
            this.attachCardEvents(cardOne);

        if (cardTwo)
            this.attachCardEvents(cardTwo);

        if (cardThree)
            this.attachCardEvents(cardThree);

        this.updatePhaseDisplay("player_action")

    }

    protected override onUpdate(dt: number): void {
        
        this.turnManager.update(dt);

        this.overlay.turnNumber = this.turnManager.turnNumber;
    
    }

    private updatePhaseDisplay(phase: TurnPhase): void {
        
        switch (phase) {

            case "player_action":

                this.overlay.phaseText = "YOUR TURN";

                break;

            case "battle_resolution":

                this.overlay.phaseText = "RESOLVING...";

                break;

            case "enemy_turn":

                this.overlay.phaseText = "ENEMY TURN";

                break;

            case "game_over":

                this.overlay.phaseText = "";

                break;

        }

    }

    private attachCardEvents(card: CardUI): void {

        card.onDragEnd = (draggedCard: CardUI, targetX: number, targetY: number) => {

            if (this.discardZone.containsPoint(targetX, targetY)) {

                const discarded = this.turnManager.discardCard(draggedCard);

                if (discarded)
                    this.removeCardFromUI(draggedCard);

                return;

            }

            const played = this.turnManager.playCard(draggedCard);

            if (played)
                this.removeCardFromUI(draggedCard);

        };

    }

    private removeCardFromUI(card: CardUI): void {

        if (card.slot)
            this.cardBar.removeCard(card.slot.slotIndex);

    }

    private drawCards(amount: number): void {

        const emptySlots = this.cardBar.countEmptySlots();

        const actualDraw = Math.min(amount, emptySlots);

        if (actualDraw <= 0) {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`Mão cheia, não é possível comprar cartas`));

            return;

        }

        const allyUnits = this.battlefield.getAliveUnits("ally");
        
        const aliveTypes = getAliveUnitTypes(allyUnits);

        if (aliveTypes.length === 0) {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`Não há tipos de unidade vivos disponíveis para seleção`));

            return;

        }

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Comprando ${actualDraw} carta(s) de tipos: ${aliveTypes.join(", ")}`));

        for (let i = 0; i < actualDraw; i++) {

            const randomIndex = Math.floor(Math.random() * aliveTypes.length);

            const type = aliveTypes[randomIndex];
            
            const cardData = generateCardForType(type);

            const slotIndex = this.cardBar.findFirstEmptySlot();

            if (slotIndex === -1)
                break;

            const newCard = this.cardBar.setCard(slotIndex, cardData);

            if (newCard) {

                this.attachCardEvents(newCard);

                if (import.meta.env.DEV)
                    import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Comprou ${cardData.name} (${type}) para o slot ${slotIndex}`));

            }

        }

    }

    private syncCardPlayability(): void {

        for (const slot of this.cardBar.slots) {

            if (!slot.currentCard)
                continue;

            const cardData = slot.currentCard.cardData;

            const isAlive = this.turnManager.isUnitAliveForCard(cardData);
            
            const wasPlayable = slot.currentCard.canBePlayed;

            slot.currentCard.canBePlayed = isAlive;

            if (import.meta.env.DEV && wasPlayable !== isAlive)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`O estado da carta ${cardData.name} foi alterada.: ${wasPlayable} -> ${isAlive}`));
            
        }

    }

    private handleGameOver(result: GameResult): void {

        this.overlay.showResult(result);

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Scene received game over: ${result}`));

    }

}