import type { Blessing, ImprovementType } from "../../@types";
import { ALLY_OBTAINABLE_TYPES, UNIT_BASE_DATA } from "../data/UnitData";
import type { RunState } from "../state/RunState";

export class BlessingSystem {

    static generate(run: RunState): Blessing {

        const roll = Math.floor(Math.random() * 3);

        switch (roll) {
        
            case 0:
                return this.generateNewTroop(run);
        
            case 1:
                return this.generateImprovement(run);
        
            default:
                return this.generateHealAll();
        
        }

    }

    private static generateNewTroop(run: RunState): Blessing {
        
        const type = ALLY_OBTAINABLE_TYPES[Math.floor(Math.random() * ALLY_OBTAINABLE_TYPES.length)];
        const base = UNIT_BASE_DATA[type];

        return {
            type: "new_troop",
            title: "New Troop",
            description: `${base.displayName} joins your party!`,
            needsChoice: run.isPartyFull(),
            newTroopType: type
        };

    }

    private static generateImprovement(run: RunState): Blessing {

        const aliveTypes = run.getAliveTypes();

        if (aliveTypes.length === 0)
            return this.generateHealAll();

        const type = aliveTypes[Math.floor(Math.random() * aliveTypes.length)];

        const improvements: ImprovementType[] = ["max_hp", "damage", "shield"];

        const improvement = improvements[Math.floor(Math.random() * improvements.length)];

        const base = UNIT_BASE_DATA[type];

        let description = "";
        
        switch (improvement) {

            case "max_hp":

                description = `${base.displayName}: +6 Max HP`;

                break;

            case "damage":

                description = `${base.displayName}: +2 Damage`;

                break;

            case "shield":

                description = `${base.displayName}: +4 Shield`;

                break;

        }

        return {
            type: "troop_improvement",
            title: "Troop Improvement",
            description,
            needsChoice: false,
            targetUnitType: type,
            improvementType: improvement
        };

    }

    private static generateHealAll(): Blessing {

        return {
            type: "heal_all",
            title: "Healing Light",
            description: "All troops heal 30% of their max HP",
            needsChoice: false
        };

    }

    static apply(blessing: Blessing, run: RunState, replaceIndex?: number): void {

        switch (blessing.type) {

            case "new_troop":

                if (!blessing.newTroopType)
                    return;

                if (replaceIndex !== undefined && replaceIndex >= 0 && replaceIndex < run.party.length)
                    run.replacePartyUnit(replaceIndex, blessing.newTroopType);

                else if (!run.isPartyFull())
                    run.addPartyUnit(blessing.newTroopType);
                
                break;

            case "troop_improvement":

                if (!blessing.targetUnitType || !blessing.improvementType)
                    return;

                for (const unit of run.party) {

                    if (unit.type !== blessing.targetUnitType)
                        continue;

                    switch (blessing.improvementType) {

                        case "max_hp":

                            unit.maxHp += 6;

                            unit.currentHp = Math.min(unit.currentHp + 6, unit.maxHp);

                            break;

                        case "damage":

                            unit.bonusDamage += 2;

                            break;

                        case "shield":

                            unit.bonusShield += 4;

                            break;

                    }

                }

                break;

            case "heal_all":

                for (const unit of run.party) {
                    
                    if (unit.currentHp <= 0)
                        continue;

                    const healAmount = Math.floor(unit.maxHp * 0.3);

                    unit.currentHp = Math.min(unit.maxHp, unit.currentHp + healAmount);

                }

                break;

        }

    }

}