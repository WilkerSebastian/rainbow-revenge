import { createWhiteTexture } from "../../lib/renderer/WhiteTexture";
import { Scene } from "../../lib/scene/Scene";
import { createCanvasFont } from "../../lib/ui/CanvasFont";
import { game } from "../../main";
import { Battlefield } from "../battle/Battlefield";
import { CardBar } from "../cards/CardBar";
import { GameTurnManager } from "../manager/GameTurnManager";

export const GameScene = (width: number, height: number) => {

    const white = createWhiteTexture(game.gl);

    const font = createCanvasFont(game.gl);

    const scene = new Scene(width, height);

    const battlefield = new Battlefield(scene, white, font);

    const turnManager = new GameTurnManager(battlefield);

    battlefield.spawnUnit("Guerreiro", "ally", 1, 30, white);     
    battlefield.spawnUnit("Arqueira", "ally", 2, 22, white);    
    battlefield.spawnUnit("Unicornio", "ally", 3, 25, white);    

    const boss = battlefield.spawnUnit("Chefe Tribal", "enemy", 3, 50, white);
    boss.shield = 10; 

    battlefield.spawnUnit("Guerreiro", "enemy", 2, 20, white);
    battlefield.spawnUnit("Guerreiro", "enemy", 1, 35, white);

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

    cardBar.slots.forEach(slot => {

        if (slot.currentCard) {

            slot.currentCard.onDragEnd = (card, targetX, targetY) => {

                const isDiscardZone = targetX > width - 160 && targetY > height - 160;

                if (isDiscardZone) {

                    turnManager.discardCard(card);

                    cardBar.removeCard(slot.slotIndex);

                } 
                else {
                    
                    const success = turnManager.playCard(card, targetX, targetY);

                    if (success)
                        cardBar.removeCard(slot.slotIndex);

                }

            };

        }

    });

    return scene;

}