import { UIPanel } from "../../lib/ui/UIPanel";
import type { Texture } from "../../lib/renderer/Texture";
import type { BitmapFont } from "../../lib/ui/BitmapFont";
import { CardSlot } from "./CardSlot";
import { CardUI } from "./CardUI";
import type { CardBarConfig, CardDefinition } from "../../@types";

export class CardBar extends UIPanel {

    public readonly slots: CardSlot[] = [];
    public readonly slotCount = 8;

    public cardWidth: number;
    public cardHeight: number;
    public gap: number;
    public paddingX: number;
    public paddingY: number;

    private font: BitmapFont;

    constructor(
        whiteTexture: Texture,
        font: BitmapFont,
        config: CardBarConfig = {},
        onSlotClick?: (slotIndex: number) => void
    ) {

        super();

        this.texture = whiteTexture;
        this.font = font;

        this.cardWidth = config.cardWidth ?? 80;
        this.cardHeight = config.cardHeight ?? 120;
        this.gap = config.gap ?? 10;
        this.paddingX = config.paddingX ?? 18;
        this.paddingY = config.paddingY ?? 12;

        this.r = 0.08;
        this.g = 0.08;
        this.b = 0.12;
        this.a = 0.90;

        this.zIndex = 10;

        const totalWidth = (this.slotCount * this.cardWidth) + ((this.slotCount - 1) * this.gap) + (this.paddingX * 2);

        const totalHeight = this.cardHeight + (this.paddingY * 2);

        this.setSize(totalWidth, totalHeight);

        this.anchor("bottom-center", 0, -12);

        for (let i = 0; i < this.slotCount; i++) {

            const slot = new CardSlot(i, whiteTexture, this.cardWidth, this.cardHeight);

            slot.onClick = () => {

                if (onSlotClick)
                    onSlotClick(i);

            };

            this.slots.push(slot);

        }

    }

    public findFirstEmptySlot(): number {

        for (let i = 0; i < this.slotCount; i++) {

            if (!this.slots[i].currentCard)
                return i;

        }

        return -1;

    }

    public countEmptySlots(): number {

        let count = 0;

        for (let i = 0; i < this.slotCount; i++) {

            if (!this.slots[i].currentCard)
                count++;

        }

        return count;

    }

    public countCards(): number {

        let count = 0;

        for (let i = 0; i < this.slotCount; i++) {

            if (this.slots[i].currentCard)
                count++;

        }

        return count;

    }

    public setCard(slotIndex: number, cardData: CardDefinition): CardUI | null {

        if (slotIndex < 0 || slotIndex >= this.slotCount)
            return null;

        const slot = this.slots[slotIndex];

        if (slot.currentCard)
            slot.currentCard.destroy();

        const cardUI = new CardUI(cardData, this.font, this.texture!, this.cardWidth, this.cardHeight);
        cardUI.slot = slot;

        slot.currentCard = cardUI;

        if (this.scene)
            this.scene.addUI(cardUI);

        return cardUI;

    }

    public removeCard(slotIndex: number): void {

        const slot = this.slots[slotIndex];

        if (slot && slot.currentCard) {

            slot.currentCard.destroy();

            slot.currentCard = null;

        }

    }

    public clearAllCards(): void {

        for (let i = 0; i < this.slotCount; i++)
            this.removeCard(i);

    }

    override start(): void {

        if (!this.scene)
            return;

        for (const slot of this.slots)
            this.scene.addUI(slot);

        this.layoutSlots();

    }

    protected override onUpdate(_dt: number): void {
        this.layoutSlots();
    }

    private layoutSlots(): void {

        const totalSlotsWidth = (this.slotCount * this.cardWidth) + ((this.slotCount - 1) * this.gap);

        const startX = this.x - (totalSlotsWidth * 0.5) + (this.cardWidth * 0.5);

        for (let i = 0; i < this.slots.length; i++) {
            this.slots[i].x = startX + i * (this.cardWidth + this.gap);
            this.slots[i].y = this.y;
        }

    }

    override destroy(): void {

        for (const slot of this.slots) {

            if (slot.currentCard)
                slot.currentCard.destroy();

            slot.destroy();

        }

        super.destroy();

    }

}