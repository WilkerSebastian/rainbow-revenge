import type { Battlefield } from "./Battlefield";
import type { Unit, UnitSide } from "./Units";
import type { TargetRule } from "../cards/CardData";

export class TargetResolver {

    static resolve(
        battlefield: Battlefield,
        casterSide: UnitSide,
        rule: TargetRule
    ): Unit | null {

        const enemySide: UnitSide = casterSide === "ally" ? "enemy" : "ally";

        let target: Unit | null = null;

        switch (rule) {

            case "enemy_front":
                target = battlefield.getFrontUnit(enemySide);

                break;

            case "enemy_back":
                target = battlefield.getBackUnit(enemySide);

                break;

            case "enemy_middle":
                target = battlefield.getMiddleUnit(enemySide);

                break;

            case "ally_lowest_hp":
                target = battlefield.getLowestHpAlly(casterSide);

                break;

            default:
                target = null;
                
        }

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => {

                if (target)
                    DebugLog.info(`${casterSide} usou ${rule} -> ${target.unitName}`);

                else
                    DebugLog.warn(`${casterSide} usou ${rule} -> sem alvo válido`);
            
            });

        return target;

    }

    static hasValidTarget(
        battlefield: Battlefield,
        casterSide: UnitSide,
        rule: TargetRule
    ): boolean {
        return TargetResolver.resolve(battlefield, casterSide, rule) !== null;
    }

}