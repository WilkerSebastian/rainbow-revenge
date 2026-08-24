import { GamaSource } from "./lib/core/GamaSource";
import { SceneManager } from "./lib/core/SceneManager";
import { GameContext } from "./scripts/manager/GameContext";
import { BattleScene } from "./scripts/scenes/BattleScene";

const game = new GamaSource();

const scenes = new SceneManager(game);

const context = new GameContext(game, scenes);

scenes.register("battle", (width, height) => new BattleScene(width, height, game.gl, context));

scenes.change("battle");

game.start();

export { game };