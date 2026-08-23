import type { CardData } from "./CardData";

let cardIdCounter = 0;

export function generateCardForType(owner: "warrior" | "archer" | "unicorn"): CardData {

    cardIdCounter++;

    switch (owner) {

        case "warrior":
            return {
                id: `warrior_${cardIdCounter}`,
                name: "Slash",
                owner: "warrior",
                range: "Melee",
                description: "Deal 8 damage to the front.",
                effect: {
                    type: "damage",
                    amount: 8,
                    target: "enemy_front"
                }
            };

        case "archer":
            return {
                id: `archer_${cardIdCounter}`,
                name: "Arrow",
                owner: "archer",
                range: "Range",
                description: "Deal 6 ranged damage.",
                effect: {
                    type: "damage",
                    amount: 6,
                    target: "enemy_back"
                }
            };

        case "unicorn":
            return {
                id: `unicorn_${cardIdCounter}`,
                name: "Healing",
                owner: "unicorn",
                range: "Support",
                description: "Restore 5 health to an ally.",
                effect: {
                    type: "heal",
                    amount: 5,
                    target: "ally_lowest_hp"
                }
            };

    }

}

export function getAliveUnitTypes(aliveUnits: { slotIndex: number; isDead: boolean }[]): ("warrior" | "archer" | "unicorn")[] {

    const types: ("warrior" | "archer" | "unicorn")[] = [];

    const warrior = aliveUnits.find(u => u.slotIndex === 1);
    
    if (warrior && !warrior.isDead)
        types.push("warrior");

    const archer = aliveUnits.find(u => u.slotIndex === 2);
    
    if (archer && !archer.isDead)
        types.push("archer");

    const unicorn = aliveUnits.find(u => u.slotIndex === 3);

    if (unicorn && !unicorn.isDead)
        types.push("unicorn");

    return types;

}