import { createWhiteTexture } from "../../lib/renderer/WhiteTexture";
import { Scene } from "../../lib/scene/Scene";
import { game } from "../../main";
import { CardBar } from "../cards/CardBar";

export const GameScene = (width: number, height: number) => {

    const white = createWhiteTexture(game.gl);

    const scene = new Scene(width, height);

    const cardBar = new CardBar(
        white,
        { 
            cardWidth: 100,
            cardHeight: 180,
            gap: 16
        }, 
        slotIndex => {

            if (import.meta.env.DEV)
                import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Ação executada para a carta no slot ${slotIndex}`));
        
        }
    );

    scene.addUI(cardBar)

    return scene;

}