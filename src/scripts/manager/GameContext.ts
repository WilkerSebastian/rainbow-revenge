import type { GamaSource } from "../../lib/core/GamaSource";
import type { SceneManager } from "../../lib/core/SceneManager";
import { RunState } from "../state/RunState";

export class GameContext {

    public readonly game: GamaSource;

    public readonly scenes: SceneManager;

    public readonly run: RunState;

    constructor(game: GamaSource, scenes: SceneManager) {

        this.game = game;

        this.scenes = scenes;

        this.run = new RunState();

    }

    public startNewRun(): void {

        this.run.reset();

        this.scenes.clearCache("battle");

        this.scenes.change("battle");

    }

    public advanceToNextRound(): void {

        this.run.advanceRound();

        this.scenes.clearCache("battle");

        this.scenes.change("battle");

    }

    public openBlessingScene(): void {

        this.scenes.clearCache("blessing");

        this.scenes.change("blessing");

    }
    
}