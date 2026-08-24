import type { PartyUnit, RoundConfig, UnitType } from "../../@types";
import { UNIT_BASE_DATA, MAX_PARTY_SIZE, TOTAL_ROUNDS } from "../data/UnitData";

export class RunState {

    public currentRound: number = 1;

    public totalRounds: number = TOTAL_ROUNDS;

    public party: PartyUnit[] = [];

    public maxPartySize: number = MAX_PARTY_SIZE;

    constructor() {
        this.reset();
    }

    public reset(): void {

        this.currentRound = 1;

        this.party = [this.createPartyUnit("unicorn")];

    }

    public createPartyUnit(type: UnitType): PartyUnit {

        const base = UNIT_BASE_DATA[type];

        return {
            type,
            currentHp: base.baseHp,
            maxHp: base.baseHp,
            baseShield: base.baseShield,
            bonusDamage: 0,
            bonusShield: 0
        };

    }

    public addPartyUnit(type: UnitType): boolean {

        if (this.party.length >= this.maxPartySize)
            return false;

        this.party.push(this.createPartyUnit(type));

        return true;

    }

    public removePartyUnit(index: number): void {

        if (index >= 0 && index < this.party.length)
            this.party.splice(index, 1);

    }

    public replacePartyUnit(index: number, newType: UnitType): void {

        if (index >= 0 && index < this.party.length)
            this.party[index] = this.createPartyUnit(newType);

    }

    public getAliveTypes(): UnitType[] {

        const types = new Set<UnitType>();

        for (const unit of this.party)
            if (unit.currentHp > 0)
                types.add(unit.type);
            
        return Array.from(types);

    }

    public isPartyFull(): boolean {
        return this.party.length >= this.maxPartySize;
    }

    public advanceRound(): void {
        this.currentRound++;
    }

    public isLastRound(): boolean {
        return this.currentRound >= this.totalRounds;
    }

    public getRoundConfig(): RoundConfig {

        const configs: Record<number, RoundConfig> = {
            1: { round: 1, enemyCount: 1, baseHp: 18, baseDamage: 4, baseShield: 0, isBossRound: false },
            2: { round: 2, enemyCount: 2, baseHp: 22, baseDamage: 5, baseShield: 0, isBossRound: false },
            3: { round: 3, enemyCount: 3, baseHp: 24, baseDamage: 5, baseShield: 0, isBossRound: false },
            4: { round: 4, enemyCount: 3, baseHp: 28, baseDamage: 6, baseShield: 2, isBossRound: false },
            5: { round: 5, enemyCount: 4, baseHp: 30, baseDamage: 6, baseShield: 3, isBossRound: false },
            6: { round: 6, enemyCount: 4, baseHp: 34, baseDamage: 7, baseShield: 3, isBossRound: false },
            7: { round: 7, enemyCount: 4, baseHp: 38, baseDamage: 7, baseShield: 4, isBossRound: false },
            8: { round: 8, enemyCount: 5, baseHp: 42, baseDamage: 8, baseShield: 5, isBossRound: false },
            9: { round: 9, enemyCount: 5, baseHp: 46, baseDamage: 8, baseShield: 6, isBossRound: false },
            10: { round: 10, enemyCount: 5, baseHp: 50, baseDamage: 9, baseShield: 7, isBossRound: true }
        };

        return configs[this.currentRound] ?? configs[1];

    }

}