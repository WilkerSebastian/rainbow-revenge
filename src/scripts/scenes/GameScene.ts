import { createWhiteTexture } from "../../lib/renderer/WhiteTexture";
import { Scene } from "../../lib/scene/Scene";
import { createCanvasFont } from "../../lib/ui/CanvasFont";
import { game } from "../../main";
import { CardBar } from "../cards/CardBar";

export const GameScene = (width: number, height: number) => {

    const white = createWhiteTexture(game.gl);

    const font = createCanvasFont(game.gl);

    const scene = new Scene(width, height);

    const cardBar = new CardBar(white, font, {
        cardWidth: 100,
        cardHeight: 180,
        gap: 16
    });
    scene.addUI(cardBar);

    cardBar.setCard(0, {
        id: "c1",
        name: "Corte",
        owner: "warrior",
        range: "Corpo a Corpo",
        description: "Causa 8 de dano na frente."
    });

    cardBar.setCard(1, {
        id: "c2",
        name: "Flecha",
        owner: "archer",
        range: "Longo Alcance",
        description: "Causa 6 de dano a distancia."
    });

    cardBar.setCard(2, {
        id: "c3",
        name: "Cura",
        owner: "unicorn",
        range: "Suporte",
        description: "Restaura 5 de vida aliada."
    });

    return scene;

}