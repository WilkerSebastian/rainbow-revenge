import { GameObject } from "../gs/GameObject";
import {
    createRect,
    pointInRect,
    setRectFromCenter,
} from "../math/collision/Collision2D";
import type { Rect } from "../math/collision/Collision2D";
import type { SpriteBatch } from "../renderer/SpriteBatch";

export abstract class UIElement extends GameObject {

    width = 0;
    height = 0;

    interactive = true;
    hovered = false;
    pressed = false;

    onClick: (() => void) | null = null;

    protected readonly rect: Rect = createRect(0, 0, 0, 0);

    private pressValid = false;

    override update(dt: number): void {

        this.updateRect();

        this.handleInput();

        this.onUpdate(dt);

    }

    setTopLeft(left: number, top: number): void {

        this.x = left + this.width * this.scaleX * 0.5;
        this.y = top + this.height * this.scaleY * 0.5;

    }

    setSize(width: number, height: number): void {

        this.width = width;
        this.height = height;

        this.updateRect();

    }

    abstract override draw(_batch: SpriteBatch): void;

    protected onUpdate(_dt: number): void {}

    protected onPress(): void {}

    protected onRelease(): void {}

    protected onHoverEnter(): void {}

    protected onHoverExit(): void {}

    protected onClickAction(): void {}

    private updateRect(): void {
        setRectFromCenter(
            this.rect,
            this.x,
            this.y,
            this.width * this.scaleX,
            this.height * this.scaleY
        );
    }

    private handleInput(): void {

        if (!this.interactive || !this.enabled) {

            this.hovered = false;
            this.pressed = false;
            this.pressValid = false;

            return;

        }

        const input = this.scene?.input;

        if (!input) {

            this.hovered = false;
            this.pressed = false;
            this.pressValid = false;

            return;

        }

        const wasHovered = this.hovered;
        const wasPressed = this.pressed;

        this.hovered = pointInRect(input.mouseX, input.mouseY, this.rect);

        if (this.hovered && input.isMouseJustPressed(0)) {

            this.pressed = true;

            this.pressValid = true;

        }

        if (this.pressed && !this.hovered)
            this.pressValid = false;

        if (this.pressed && input.isMouseJustReleased(0)) {

            if (this.hovered && this.pressValid) {

                this.onClickAction();

                if (this.onClick)
                    this.onClick();

            }

            this.pressed = false;
            this.pressValid = false;

        }

        if (this.hovered && !wasHovered)
            this.onHoverEnter();

        if (!this.hovered && wasHovered)
            this.onHoverExit();

        if (this.pressed && !wasPressed)
            this.onPress();

        if (!this.pressed && wasPressed)
            this.onRelease();

    }
    
}