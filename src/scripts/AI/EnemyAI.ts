import type { CardDefinition } from "../../@types";
import type { Battlefield } from "../battle/Battlefield";
import { TargetResolver } from "../battle/TargetResolver";
import { DeckManager } from "../manager/DeckManager";

export class EnemyAI {

    private hand: CardDefinition[] = [];

    private maxHandSize = 8;

    private battlefield: Battlefield;

    constructor(battlefield: Battlefield) {
        this.battlefield = battlefield;
    }

    public resetHand(): void {
        this.hand = [];
    }

    public drawCards(amount: number): void {

        const emptySlots = this.maxHandSize - this.hand.length;

        const actualDraw = Math.min(amount, emptySlots);

        if (actualDraw <= 0)
            return;

        const enemyUnits = this.battlefield.getAliveUnits("enemy");

        const aliveTypes = [...new Set(enemyUnits.map(u => u.unitType))];

        if (aliveTypes.length === 0)
            return;

        const drawn = DeckManager.drawCards(aliveTypes, actualDraw);

        this.hand.push(...drawn);

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`O inimigo comprou ${drawn.length} cartas. Mão ${this.hand.length}/${this.maxHandSize}`));

    }

    public decideAction(): { type: "play" | "discard"; card: CardDefinition } | null {

        if (this.hand.length === 0)
            return null;

        const playableCards = this.hand.filter(card => card.effects.some(effect =>
            TargetResolver.hasValidTarget(this.battlefield, "enemy", effect.target)
        ));

        if (playableCards.length === 0) {

            const index = Math.floor(Math.random() * this.hand.length);

            const card = this.hand[index];

            this.hand.splice(index, 1);

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) =>
                    DebugLog.info(`O inimigo descartou ${card.name}, sem alvos válidos`));

            return { type: "discard", card };

        }

        const index = Math.floor(Math.random() * playableCards.length);

        const card = playableCards[index];

        const handIndex = this.hand.indexOf(card);

        this.hand.splice(handIndex, 1);

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`O inimigo jogou ${card.name}`));

        return { type: "play", card };

    }

    public getHandSize(): number {
        return this.hand.length;
    }

}