import { GamaSource } from "./lib/core/GamaSource";
import { SceneManager } from "./lib/core/SceneManager";
import { BattleScene } from "./scripts/scenes/BattleScene";

const game = new GamaSource();

const scenes = new SceneManager(game);

scenes.register("game", (width, height) => new BattleScene(width, height, game.gl));

scenes.change("game");

game.start();

export { game };