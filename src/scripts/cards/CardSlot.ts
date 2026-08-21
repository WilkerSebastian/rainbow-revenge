import { UIButton } from "../../lib/ui/UIButton";
import type { Texture } from "../../lib/renderer/Texture";

export class CardSlot extends UIButton {

    public slotIndex: number;
    public cardData: any = null;

    constructor(index: number, texture: Texture) {

        super();

        this.slotIndex = index;
        this.texture = texture;

        this.width = 70;
        this.height = 100;

        this.normalR = 0.18;
        this.normalG = 0.18;
        this.normalB = 0.24;
        this.normalA = 0.9;

        this.hoverR = 0.28;
        this.hoverG = 0.28;
        this.hoverB = 0.38;
        this.hoverA = 1.0;

        this.pressedR = 0.12;
        this.pressedG = 0.12;
        this.pressedB = 0.18;
        this.pressedA = 1.0;

    }

}