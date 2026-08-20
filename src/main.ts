import { GamaSource } from "./lib/core/GamaSource";
import { Scene } from "./lib/scene/Scene";
import { createWhiteTexture } from "./lib/renderer/WhiteTexture";
import { UIButton } from "./lib/ui/UIButton";
import { UIPanel } from "./lib/ui/UIPanel";
import { UILabel } from "./lib/ui/UILabel";
import { createCanvasFont } from "./lib/ui/CanvasFont";

const game = new GamaSource();
const scene = new Scene(game.width, game.height);

const white = createWhiteTexture(game.gl);
const font = createCanvasFont(game.gl);

const panel = new UIPanel();
panel.texture = white;
panel.width = 260;
panel.height = 160;
panel.setTopLeft(20, 20);
panel.zIndex = 0;

const button = new UIButton();
button.texture = white;
button.width = 200;
button.height = 60;
button.setTopLeft(50, 100);
button.zIndex = 1;

const label = new UILabel();
label.setFont(font);
label.setText("aperta");
label.textAlign = "center";
label.x = button.x;
label.y = button.y;
label.zIndex = 2;

button.onClick = () => {
  label.setText("lol");
};

scene.addUI(panel);
scene.addUI(button);
scene.addUI(label);

game.setScene(scene);
game.start();

export {};