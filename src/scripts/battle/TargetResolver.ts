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

        switch (rule) {

            case "enemy_front":
                return battlefield.getFrontUnit(enemySide);

            case "enemy_back":
                return battlefield.getBackUnit(enemySide);

            case "enemy_middle":
                return battlefield.getMiddleUnit(enemySide);

            case "ally_lowest_hp":
                return battlefield.getLowestHpAlly(casterSide);

            default:
                return null;
                
        }

    }

    static hasValidTarget(
        battlefield: Battlefield,
        casterSide: UnitSide,
        rule: TargetRule
    ): boolean {
        return TargetResolver.resolve(battlefield, casterSide, rule) !== null;
    }

}