import { GamaSource } from "./lib/core/GamaSource";
import { SceneManager } from "./lib/core/SceneManager";
import { Scene } from "./lib/scene/Scene";
import { createWhiteTexture } from "./lib/renderer/WhiteTexture";
import { createCanvasFont } from "./lib/ui/CanvasFont";
import { UIButton } from "./lib/ui/UIButton";
import { UILabel } from "./lib/ui/UILabel";
import { DebugBox } from "./scripts/DebugBox";
import { setDebugDraw } from "./lib/debug/debug";

const game = new GamaSource();

const white = createWhiteTexture(game.gl);
const font = createCanvasFont(game.gl);

const scenes = new SceneManager(game);

scenes.register("menu", (width, height) => {

  const scene = new Scene(width, height);

  const title = new UILabel();
  title.setFont(font);
  title.setText("Menu");
  title.textAlign = "center";
  title.fontScale = 1.5;
  title.x = width * 0.5;
  title.y = height * 0.3;
  title.zIndex = 0;

  const startButton = new UIButton();
  startButton.texture = white;
  startButton.width = 220;
  startButton.height = 60;
  startButton.x = width * 0.5;
  startButton.y = height * 0.55;
  startButton.zIndex = 1;

  const startLabel = new UILabel();
  startLabel.setFont(font);
  startLabel.setText("Start");
  startLabel.textAlign = "center";
  startLabel.x = startButton.x;
  startLabel.y = startButton.y;
  startLabel.zIndex = 2;

  startButton.onClick = () => {
    scenes.clearCache("game");
    scenes.change("game");
  };

  scene.addUI(title);
  scene.addUI(startButton);
  scene.addUI(startLabel);

  return scene;

});

scenes.register("game", (width, height) => {

  const scene = new Scene(width, height);

  if (import.meta.env.DEV) {

    import("./lib/debug/DebugDraw").then(({ DebugDraw }) => {
      setDebugDraw(new DebugDraw(game.gl));
    });
  
    scene.add(new DebugBox());
  
  }

  const title = new UILabel();
  title.setFont(font);
  title.setText("Game Scene");
  title.textAlign = "center";
  title.fontScale = 1.5;
  title.x = width * 0.5;
  title.y = height * 0.3;
  title.zIndex = 0;

  const menuButton = new UIButton();
  menuButton.texture = white;
  menuButton.width = 220;
  menuButton.height = 60;
  menuButton.x = width * 0.5;
  menuButton.y = height * 0.6;
  menuButton.zIndex = 1;

  const menuLabel = new UILabel();
  menuLabel.setFont(font);
  menuLabel.setText("Menu");
  menuLabel.textAlign = "center";
  menuLabel.x = menuButton.x;
  menuLabel.y = menuButton.y;
  menuLabel.zIndex = 2;

  menuButton.onClick = () => {
    scenes.change("menu");
  };

  scene.addUI(title);
  scene.addUI(menuButton);
  scene.addUI(menuLabel);

  return scene;

});

scenes.change("menu");

game.start();

export {};