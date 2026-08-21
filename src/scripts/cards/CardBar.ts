import { UIPanel } from "../../lib/ui/UIPanel";
import type { Texture } from "../../lib/renderer/Texture";
import { CardSlot } from "./CardSlot";

export interface CardBarOptions {
    slotCount?: number;
    cardWidth?: number;
    cardHeight?: number;
    gap?: number;
    paddingX?: number;
    paddingY?: number;
}

export class CardBar extends UIPanel {

    public readonly slots: CardSlot[] = [];
    
    private slotCount: number;
    private slotWidth: number;
    private slotHeight: number;
    private gap: number;
    private paddingX: number;
    private paddingY: number;

    constructor(
        texture: Texture,
        options: CardBarOptions = {},
        onSlotClick?: (index: number) => void
    ) {

        super();
        
        this.texture = texture;

        this.slotCount = options.slotCount ?? 8;
        this.slotWidth = options.cardWidth ?? 70;
        this.slotHeight = options.cardHeight ?? 100;
        this.gap = options.gap ?? 12;
        this.paddingX = options.paddingX ?? 20;
        this.paddingY = options.paddingY ?? 16;

        this.r = 0.08;
        this.g = 0.08;
        this.b = 0.12;
        this.a = 0.85;
        this.zIndex = 10;

        this.anchor("bottom-center", 0, -16);

        for (let i = 0; i < this.slotCount; i++) {

            const slot = new CardSlot(i, texture);

            slot.zIndex = this.zIndex + 1;
            slot.setSize(this.slotWidth, this.slotHeight);

            slot.onClick = () => {

                if (onSlotClick) 
                    onSlotClick(i);

            };

            this.slots.push(slot);

        }

        this.recalculateBounds();

    }

    public setCardSize(width: number, height: number): void {

        this.slotWidth = width;
        this.slotHeight = height;

        for (const slot of this.slots)
            slot.setSize(width, height);

        this.recalculateBounds();
        this.layoutSlots();

    }

    private recalculateBounds(): void {

        const totalSlotsWidth = (this.slotCount * this.slotWidth) + ((this.slotCount - 1) * this.gap);

        this.setSize(
            totalSlotsWidth + (this.paddingX * 2),
            this.slotHeight + (this.paddingY * 2)
        );

    }

    private layoutSlots(): void {

        const totalSlotsWidth = (this.slotCount * this.slotWidth) + ((this.slotCount - 1) * this.gap);
        const startX = this.x - (totalSlotsWidth * 0.5) + (this.slotWidth * 0.5);

        for (let i = 0; i < this.slots.length; i++) {

            const slot = this.slots[i];

            slot.x = startX + i * (this.slotWidth + this.gap);
            slot.y = this.y;

        }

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

    override destroy(): void {

        for (const slot of this.slots)
            slot.destroy();
        
        super.destroy();

    }

}