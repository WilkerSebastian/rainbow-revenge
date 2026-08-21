import { GamaSource } from "./lib/core/GamaSource";
import { SceneManager } from "./lib/core/SceneManager";
import { GameScene } from "./scripts/scenes/GameScene";

const game = new GamaSource();

const scenes = new SceneManager(game);

scenes.register("game", GameScene);

scenes.change("game");

game.start();

export { game };