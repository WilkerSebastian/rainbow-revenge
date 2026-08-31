import { Scene } from "../../lib/scene/Scene";
import { createWhiteTexture } from "../../lib/renderer/WhiteTexture";
import { createCanvasFont } from "../../lib/ui/CanvasFont";
import { Battlefield } from "../battle/Battlefield";
import { CardBar } from "../cards/CardBar";
import { DiscardZone } from "../cards/DiscardZone";
import { GameOverlay } from "../ui/GameOverlay";
import { GameTurnManager } from "../manager/GameTurnManager";
import type { CardUI } from "../cards/CardUI";
import type { FloatingTextType, GameResult, TurnPhase } from "../../@types";
import { UNIT_BASE_DATA, UNIT_TYPE_PRIORITY } from "../data/UnitData";
import type { GameContext } from "../manager/GameContext";
import { DeckManager } from "../manager/DeckManager";
import { FloatingText } from "../ui/FloatingText";
import { getUnitTexture } from "../sprites";

export class BattleScene extends Scene {

    private readonly battlefield: Battlefield;
    private readonly turnManager: GameTurnManager;
    private readonly cardBar: CardBar;
    private readonly discardZone: DiscardZone;
    private readonly overlay: GameOverlay;
    private readonly context: GameContext;
    private readonly white: ReturnType<typeof createWhiteTexture>;
    private readonly gl: WebGL2RenderingContext;

    private font: ReturnType<typeof createCanvasFont>;
    private gameOverDelay: number = 0;

    private partySlotMap = new Map<number, number>();

    constructor(width: number, height: number, gl: WebGL2RenderingContext, context: GameContext) {

        super(width, height);

        this.context = context;

        this.white = createWhiteTexture(gl);

        this.font = createCanvasFont(gl);

        this.gl = gl

        this.battlefield = new Battlefield(this, this.white, this.font);
        this.turnManager = new GameTurnManager(this.battlefield);

        const roundConfig = this.context.run.getRoundConfig();

        this.turnManager.enemyDamageBonus = Math.max(0, roundConfig.baseDamage - 5);

        this.spawnAlliedUnits();
        this.spawnEnemyUnits();

        this.turnManager.resetEnemyHand();
        this.turnManager.drawEnemyInitialHand(4);

        this.cardBar = new CardBar(this.white, this.font, {
            cardWidth: 100,
            cardHeight: 180,
            gap: 16
        });

        this.addUI(this.cardBar);

        this.discardZone = new DiscardZone(this.white, this.font, 130, 110);
        this.discardZone.anchor("bottom-right", -20, -12);

        this.addUI(this.discardZone);

        this.overlay = new GameOverlay(this.white, this.font);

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

        this.turnManager.onEnemyAttack = (cardName: string, damage: number) => {
            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.warn(`Jogador usou ${cardName} (${damage} dano base)`));
        };

        this.turnManager.onEffectApplied = (_: string, targetX: number, targetY: number, kind: string, amount: number) => {
            this.spawnFloatingText(targetX, targetY, kind as FloatingTextType, amount);
        };

        this.drawInitialHand();

        this.syncCardPlayability();

        this.updatePhaseDisplay("player_action");

    }

    protected override onUpdate(dt: number): void {

        this.turnManager.update(dt);
        this.overlay.turnNumber = this.turnManager.turnNumber;

        if (this.turnManager.gameResult == null)
            return;

        if (this.gameOverDelay > 0) {

            this.gameOverDelay -= dt;

            if (this.gameOverDelay <= 0)
                if (this.turnManager.gameResult === "victory" && !this.context.run.isLastRound()) {

                    this.context.openBlessingScene();

                    return;

                }

            return

        }

        const input = this.input;

        if (input && input.isMouseJustPressed(0))
            this.context.startNewRun();

    }

    private spawnAlliedUnits(): void {

        const party = this.context.run.party;

        this.partySlotMap.clear();

        const sorted = party
            .map((unit, partyIndex) => ({ unit, partyIndex }))
            .sort((a, b) => UNIT_TYPE_PRIORITY[a.unit.type] - UNIT_TYPE_PRIORITY[b.unit.type]);

        for (let i = 0; i < sorted.length; i++) {

            const { unit: partyUnit, partyIndex } = sorted[i];

            const slotIndex = i + 1;

            const base = UNIT_BASE_DATA[partyUnit.type];

            const unitTexture = getUnitTexture(this.gl, partyUnit.type);

            const unit = this.battlefield.spawnUnit(
                base.displayName,
                partyUnit.type,
                "ally",
                slotIndex,
                partyUnit.maxHp,
                unitTexture
            );

            unit.hp = partyUnit.currentHp;

            unit.shield = partyUnit.baseShield + partyUnit.bonusShield;

            unit.bonusDamage = partyUnit.bonusDamage;

            this.partySlotMap.set(slotIndex, partyIndex);

        }

    }

    private spawnEnemyUnits(): void {

        const config = this.context.run.getRoundConfig();

        const allowedTypes = config.allowedEnemyTypes;

        for (let i = 0; i < config.enemyCount; i++) {

            const randomIndex = Math.floor(Math.random() * allowedTypes.length);

            const type = allowedTypes[randomIndex];

            const base = UNIT_BASE_DATA[type];

            const unitTexture = getUnitTexture(this.gl, type);

            const hpModifier = type === "knight" ? 1.25 : type === "archer" ? 0.85 : 1.0;

            const shieldBonus = type === "knight" ? 3 : 0;

            const enemyHp = Math.round(config.baseHp * hpModifier);

            const unit = this.battlefield.spawnUnit(
                base.displayName,
                type,
                "enemy",
                i + 1,
                enemyHp,
                unitTexture
            );

            unit.shield = config.baseShield + shieldBonus;

        }

        if (config.isBossRound) {

            const bossData = UNIT_BASE_DATA["boss"];

            const bossTexture = getUnitTexture(this.gl, "boss");

            const boss = this.battlefield.spawnUnit(
                bossData.displayName,
                "boss",
                "enemy",
                config.enemyCount + 1,
                bossData.baseHp,
                bossTexture
            );

            boss.shield = bossData.baseShield;

        }

    }

    private drawInitialHand(): void {

        const aliveTypes = this.context.run.getAliveTypes();

        const hand = DeckManager.drawInitialHand(aliveTypes, 4);

        for (let i = 0; i < hand.length && i < this.cardBar.slotCount; i++) {
            const newCard = this.cardBar.setCard(i, hand[i]);
            if (newCard)
                this.attachCardEvents(newCard);
        }

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Mão inicial com ${hand.length} cartas`));

    }

    private drawCards(amount: number): void {

        const emptySlots = this.cardBar.countEmptySlots();

        const actualDraw = Math.min(amount, emptySlots);

        if (actualDraw <= 0)
            return;

        const aliveTypes = this.context.run.getAliveTypes();

        if (aliveTypes.length === 0)
            return;

        const drawn = DeckManager.drawCards(aliveTypes, actualDraw);

        for (const cardData of drawn) {

            const slotIndex = this.cardBar.findFirstEmptySlot();

            if (slotIndex === -1)
                break;

            const newCard = this.cardBar.setCard(slotIndex, cardData);

            if (newCard)
                this.attachCardEvents(newCard);

        }

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Recebeu ${drawn.length} cartas`));

    }

    private syncCardPlayability(): void {

        for (const slot of this.cardBar.slots) {

            if (!slot.currentCard)
                continue;

            const cardDef = slot.currentCard.cardData;

            const isAlive = this.turnManager.isUnitAliveForCard(cardDef);

            slot.currentCard.canBePlayed = isAlive;

        }

    }

    private attachCardEvents(card: CardUI): void {

        card.onDragEnd = (draggedCard: CardUI, targetX: number, targetY: number) => {

            if (this.discardZone.containsPoint(targetX, targetY)) {

                const discarded = this.turnManager.discardCard(draggedCard);

                if (discarded) {

                    this.discardZone.discardCount++;

                    this.removeCardFromUI(draggedCard);

                }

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

    private updatePhaseDisplay(phase: TurnPhase): void {

        const round = this.context.run.currentRound;

        switch (phase) {

            case "player_action":

                this.overlay.phaseText = `ROUND ${round} - YOUR TURN`;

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

    private saveBattleResults(): void {

        const party = this.context.run.party;

        for (const [slotIndex, partyIndex] of this.partySlotMap) {

            const battleUnit = this.battlefield.getUnit("ally", slotIndex);

            if (battleUnit && !battleUnit.isDead)
                party[partyIndex].currentHp = battleUnit.hp;

            else
                party[partyIndex].currentHp = 0;

        }

        this.context.run.party = party.filter(u => u.currentHp > 0);

    }

    private handleGameOver(result: GameResult): void {

        this.overlay.showResult(result);

        if (result === "victory") {

            this.saveBattleResults();

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(` Vitoria no round ${this.context.run.currentRound}`));

        }

        if (result === "defeat")
            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Derrota no round ${this.context.run.currentRound}`));

        this.gameOverDelay = 2;

    }

    private spawnFloatingText(x: number, y: number, type: FloatingTextType, amount: number): void {

        let text = "";
        let offsetY = -50;

        switch (type) {

            case "damage":

                text = `-${amount}`;

                break;

            case "heal":

                text = `+${amount}`;

                break;

            case "shield":

                text = `+${amount}`;

                break;

            case "poison":

                text = `-${amount}`;

                offsetY = -35;

                break;

        }

        const floating = new FloatingText(text, x, y + offsetY, type, this.font);

        this.add(floating);

    }

}