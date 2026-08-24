import type { Battlefield } from "./Battlefield";
import type { UnitSide, TargetRule } from "../../@types";
import type { Unit } from "./Units";

export class TargetResolver {

    static resolve(
        battlefield: Battlefield,
        casterSide: UnitSide,
        rule: TargetRule,
        casterUnit?: Unit
    ): Unit[] {

        const enemySide: UnitSide = casterSide === "ally" ? "enemy" : "ally";

        let targets: Unit[] = [];

        let unit: Unit | null = null

        if (rule == "enemy_front")
            unit = battlefield.getFrontUnit(enemySide);

        else if (rule == "enemy_back")
            unit = battlefield.getBackUnit(enemySide);

        else if (rule == "enemy_middle")
            unit = battlefield.getMiddleUnit(enemySide);

        else if (rule == "all_enemies")
            targets = battlefield.getAliveUnits(enemySide);

        else if (rule == "ally_front")
            unit = battlefield.getFrontUnit(casterSide);

        else if (rule == "ally_lowest_hp")
            unit = battlefield.getLowestHpUnit(casterSide);

        else if (rule == "all_allies")
            targets = battlefield.getAliveUnits(casterSide);

        else if (rule == "self") {

            if (casterUnit && !casterUnit.isDead)
                unit = casterUnit;

            else
                unit = battlefield.getFrontUnit(casterSide);

        }

        if (unit)
            targets = [unit]

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => {

                if (targets)
                    DebugLog.info(`${casterSide} usou ${rule} -> (${targets.map(t => t.unitName).join(",")})`);

                else
                    DebugLog.warn(`${casterSide} usou ${rule} -> sem alvo válido`);

            });

        return targets;

    }

    static hasValidTarget(
        battlefield: Battlefield,
        casterSide: UnitSide,
        rule: TargetRule
    ): boolean {
        return TargetResolver.resolve(battlefield, casterSide, rule).length > 0;
    }

}