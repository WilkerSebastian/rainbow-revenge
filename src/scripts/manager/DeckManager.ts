import type { CardDefinition, CardRarity, UnitType } from "../../@types";
import { CARD_DEFINITIONS, RARITY_WEIGHTS } from "../data/CardData";

export class DeckManager {

    static getCardsForType(type: UnitType): CardDefinition[] {
        return CARD_DEFINITIONS.filter(c => c.owner === type);
    }

    static drawCardForType(type: UnitType): CardDefinition {

        const cards = this.getCardsForType(type);

        const rarity = this.rollRarity();

        const matching = cards.filter(c => c.rarity === rarity);

        if (matching.length === 0)
            return cards[Math.floor(Math.random() * cards.length)];

        return matching[Math.floor(Math.random() * matching.length)];

    }

    static drawRandomCard(aliveTypes: UnitType[]): CardDefinition | null {
        
        if (aliveTypes.length === 0)
            return null;

        const type = aliveTypes[Math.floor(Math.random() * aliveTypes.length)];

        return this.drawCardForType(type);

    }

    static drawInitialHand(aliveTypes: UnitType[], count: number): CardDefinition[] {

        const hand: CardDefinition[] = [];

        const damageCards = CARD_DEFINITIONS.filter(
            c => aliveTypes.includes(c.owner) && c.effects.some(e => e.kind === "damage")
        );

        if (damageCards.length > 0)
            hand.push(damageCards[Math.floor(Math.random() * damageCards.length)]);

        while (hand.length < count) {

            const card = this.drawRandomCard(aliveTypes);

            if (!card)
                break;

            hand.push(card);

        }

        return hand;

    }

    static drawCards(aliveTypes: UnitType[], count: number): CardDefinition[] {

        const hand: CardDefinition[] = [];

        for (let i = 0; i < count; i++) {

            const card = this.drawRandomCard(aliveTypes);
            
            if (!card)
                break;

            hand.push(card);
        
        }

        return hand;

    }

    private static rollRarity(): CardRarity {
        
        const roll = Math.random() * 100;

        if (roll < RARITY_WEIGHTS.common)
            return "common";

        if (roll < RARITY_WEIGHTS.common + RARITY_WEIGHTS.rare)
            return "rare";

        return "epic";

    }

}