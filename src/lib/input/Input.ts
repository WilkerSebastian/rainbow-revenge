export class Input {

    private canvas: HTMLCanvasElement | null = null;

    private downKeys = new Set<string>();
    private pressedKeys = new Set<string>();
    private releasedKeys = new Set<string>();

    private downButtons = new Set<number>();
    private pressedButtons = new Set<number>();
    private releasedButtons = new Set<number>();

    mouseX = 0;
    mouseY = 0;
    wheel = 0;
    mouseInside = false;

    attach(canvas: HTMLCanvasElement): void {

        this.detach();

        this.canvas = canvas;
        this.resetState();

        canvas.style.touchAction = "none";

        window.addEventListener("keydown", this.onKeyDown);
        window.addEventListener("keyup", this.onKeyUp);
        window.addEventListener("pointerup", this.onPointerUp);
        window.addEventListener("blur", this.onBlur);

        canvas.addEventListener("pointerdown", this.onPointerDown);
        canvas.addEventListener("pointermove", this.onPointerMove);
        canvas.addEventListener("pointerleave", this.onPointerLeave);
        canvas.addEventListener("wheel", this.onWheel);
        canvas.addEventListener("contextmenu", this.onContextMenu);

    }

    detach(): void {

        if (this.canvas) {

            this.canvas.removeEventListener("pointerdown", this.onPointerDown);
            this.canvas.removeEventListener("pointermove", this.onPointerMove);
            this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
            this.canvas.removeEventListener("wheel", this.onWheel);
            this.canvas.removeEventListener("contextmenu", this.onContextMenu);

        }

        window.removeEventListener("keydown", this.onKeyDown);
        window.removeEventListener("keyup", this.onKeyUp);
        window.removeEventListener("pointerup", this.onPointerUp);
        window.removeEventListener("blur", this.onBlur);

        this.canvas = null;
        this.resetState();

    }

    endFrame(): void {

        this.pressedKeys.clear();
        this.releasedKeys.clear();
        this.pressedButtons.clear();
        this.releasedButtons.clear();

        this.wheel = 0;

    }

    isDown(code: string): boolean {
        return this.downKeys.has(code);
    }

    isJustPressed(code: string): boolean {
        return this.pressedKeys.has(code);
    }

    isJustReleased(code: string): boolean {
        return this.releasedKeys.has(code);
    }

    isMouseDown(button: number = 0): boolean {
        return this.downButtons.has(button);
    }

    isMouseJustPressed(button: number = 0): boolean {
        return this.pressedButtons.has(button);
    }

    isMouseJustReleased(button: number = 0): boolean {
        return this.releasedButtons.has(button);
    }

    private resetState(): void {

        this.downKeys.clear();
        this.pressedKeys.clear();
        this.releasedKeys.clear();

        this.downButtons.clear();
        this.pressedButtons.clear();
        this.releasedButtons.clear();

        this.mouseX = 0;
        this.mouseY = 0;
        this.wheel = 0;

        this.mouseInside = false;

    }

    private updateMousePosition(event: PointerEvent): void {

        if (!this.canvas)
            return;

        const rect = this.canvas.getBoundingClientRect();

        if (rect.width === 0 || rect.height === 0)
            return;

        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        this.mouseX = (event.clientX - rect.left) * scaleX;
        this.mouseY = (event.clientY - rect.top) * scaleY;

    }

    private onKeyDown = (event: KeyboardEvent): void => {

        if (event.repeat)
            return;

        const code = event.code;

        if (!this.downKeys.has(code))
            this.pressedKeys.add(code);

        this.downKeys.add(code);

    };

    private onKeyUp = (event: KeyboardEvent): void => {

        const code = event.code;

        if (this.downKeys.has(code))
            this.releasedKeys.add(code);

        this.downKeys.delete(code);

    };

    private onPointerDown = (event: PointerEvent): void => {

        this.updateMousePosition(event);

        this.mouseInside = true;

        const button = event.button;

        if (!this.downButtons.has(button))
            this.pressedButtons.add(button);

        this.downButtons.add(button);

    };

    private onPointerMove = (event: PointerEvent): void => {

        this.updateMousePosition(event);

        this.mouseInside = true;

    };

    private onPointerUp = (event: PointerEvent): void => {

        const button = event.button;

        if (this.downButtons.has(button))
            this.releasedButtons.add(button);

        this.downButtons.delete(button);

    };

    private onPointerLeave = (): void => {
        this.mouseInside = false;
    };

    private onWheel = (event: WheelEvent): void => {
        this.wheel += event.deltaY;
    };

    private onContextMenu = (event: Event): void => {
        event.preventDefault();
    };

    private onBlur = (): void => {

        this.downKeys.clear();

        this.downButtons.clear();

    };
    
}