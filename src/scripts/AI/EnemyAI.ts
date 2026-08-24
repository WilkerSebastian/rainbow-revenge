import type { Battlefield } from "../battle/Battlefield";
import type { CardData } from "../cards/CardData";
import { generateCardForType, getAliveUnitTypes } from "../cards/CardFactory";
import { TargetResolver } from "../battle/TargetResolver";

export class EnemyAI {

    private hand: CardData[] = [];

    private maxHandSize = 8;

    private battlefield: Battlefield;

    constructor(battlefield: Battlefield) {
        this.battlefield = battlefield;
    }

    public drawCards(amount: number): void {

        const emptySlots = this.maxHandSize - this.hand.length;

        const actualDraw = Math.min(amount, emptySlots);

        if (actualDraw <= 0)
            return;

        const enemyUnits = this.battlefield.getAliveUnits("enemy");

        const aliveTypes = getAliveUnitTypes(enemyUnits);

        if (aliveTypes.length === 0)
            return;

        for (let i = 0; i < actualDraw; i++) {

            const randomIndex = Math.floor(Math.random() * aliveTypes.length);

            const type = aliveTypes[randomIndex];

            const cardData = generateCardForType(type);

            this.hand.push(cardData);

        }

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Inimigo comprou ${actualDraw} carta(s). Mão: ${this.hand.length}/${this.maxHandSize}`));
    
    }

    public decideAction(): { type: "play" | "discard"; card: CardData } | null {

        if (this.hand.length === 0)
            return null;

        const playableCards = this.hand.filter(card => {

            const effect = card.effect;

            return TargetResolver.hasValidTarget(this.battlefield, "enemy", effect.target);

        });

        if (playableCards.length === 0) {

            const randomIndex = Math.floor(Math.random() * this.hand.length);

            const card = this.hand[randomIndex];

            this.hand.splice(randomIndex, 1);

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Inimigo descartou ${card.name}, sem alvos válidos`));

            return { type: "discard", card };

        }

        const randomIndex = Math.floor(Math.random() * playableCards.length);

        const card = playableCards[randomIndex];

        const handIndex = this.hand.indexOf(card);

        this.hand.splice(handIndex, 1);

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Inimigo jogou ${card.name}`));

        return { 
            type: "play", 
            card 
        };

    }

    public getHandSize(): number {
        return this.hand.length;
    }
    
}