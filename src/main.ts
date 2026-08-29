import { GamaSource } from "./lib/core/GamaSource";
import { SceneManager } from "./lib/core/SceneManager";
import { initGameAudio } from "./scripts/audio";
import { GameContext } from "./scripts/manager/GameContext";
import { BattleScene } from "./scripts/scenes/BattleScene";
import { BlessingScene } from "./scripts/scenes/BlessingScene";

const game = new GamaSource();

const scenes = new SceneManager(game);

const context = new GameContext(game, scenes);

scenes.register("battle", (width, height) => new BattleScene(width, height, game.gl, context));

scenes.register("blessing", (width, height) => new BlessingScene(width, height, game.gl, context));

game.canvas.addEventListener("pointerdown", () => {
    initGameAudio();
}, { once: true });

scenes.change("battle");

game.start();

export { game };