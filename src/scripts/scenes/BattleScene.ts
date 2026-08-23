import { Scene } from "../../lib/scene/Scene";
import { createWhiteTexture } from "../../lib/renderer/WhiteTexture";
import { createCanvasFont } from "../../lib/ui/CanvasFont";
import { Battlefield } from "../battle/Battlefield";
import { CardBar } from "../cards/CardBar";
import { DiscardZone } from "../cards/DiscardZone";
import { GameTurnManager } from "../manager/GameTurnManager";
import type { CardUI } from "../cards/CardUI";

export class BattleScene extends Scene {

    private readonly battlefield: Battlefield;
    private readonly turnManager: GameTurnManager;
    private readonly cardBar: CardBar;
    private readonly discardZone: DiscardZone;

    constructor(width: number, height: number, gl: WebGL2RenderingContext) {

        super(width, height);

        const white = createWhiteTexture(gl);
        const font = createCanvasFont(gl);

        this.battlefield = new Battlefield(this, white, font);
        this.turnManager = new GameTurnManager(this.battlefield);

        this.battlefield.spawnUnit("Guerreiro", "ally", 1, 30, white);
        this.battlefield.spawnUnit("Arqueira", "ally", 2, 22, white);
        this.battlefield.spawnUnit("Unicornio", "ally", 3, 25, white);

        const boss = this.battlefield.spawnUnit("Chefe Tribal", "enemy", 3, 50, white);
        boss.shield = 10;

        this.battlefield.spawnUnit("Guerreiro", "enemy", 2, 20, white);
        this.battlefield.spawnUnit("Guerreiro", "enemy", 1, 35, white);

        this.cardBar = new CardBar(white, font, {
            cardWidth: 100,
            cardHeight: 180,
            gap: 16
        });

        this.addUI(this.cardBar);

        this.discardZone = new DiscardZone(white, font, 130, 110);
        this.discardZone.anchor("bottom-right", -20, -12);

        this.addUI(this.discardZone);

        const cardOne = this.cardBar.setCard(0, {
            id: "c1",
            name: "Corte",
            owner: "warrior",
            range: "Corpo a Corpo",
            description: "Causa 8 de dano na frente."
        });

        const cardTwo = this.cardBar.setCard(1, {
            id: "c2",
            name: "Flecha",
            owner: "archer",
            range: "Longo Alcance",
            description: "Causa 6 de dano a distancia."
        });

        const cardThree = this.cardBar.setCard(2, {
            id: "c3",
            name: "Cura",
            owner: "unicorn",
            range: "Suporte",
            description: "Restaura 5 de vida aliada."
        });

        if (cardOne)
            this.attachCardEvents(cardOne);

        if (cardTwo)
            this.attachCardEvents(cardTwo);

        if (cardThree)
            this.attachCardEvents(cardThree);

    }

    protected override onUpdate(dt: number): void {
        this.turnManager.update(dt);
    }

    private attachCardEvents(card: CardUI): void {

        card.onDragEnd = (draggedCard: CardUI, targetX: number, targetY: number) => {

            if (this.discardZone.containsPoint(targetX, targetY)) {

                const discarded = this.turnManager.discardCard(draggedCard);

                if (discarded)
                    this.removeCardFromUI(draggedCard);

                return;

            }

            const played = this.turnManager.playCard(draggedCard, targetX, targetY);

            if (played)
                this.removeCardFromUI(draggedCard);

        };

    }

    private removeCardFromUI(card: CardUI): void {

        if (card.slot)
            this.cardBar.removeCard(card.slot.slotIndex);

    }

}