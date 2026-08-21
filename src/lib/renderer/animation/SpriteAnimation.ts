import { Sprite } from "./Sprite";
import type { Texture } from "../Texture";

export interface FrameRect {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface GridAnimationOptions {
    frameWidth: number;
    frameHeight: number;
    count: number;
    columns?: number;
    startX?: number;
    startY?: number;
    spacingX?: number;
    spacingY?: number;
    fps: number;
    loop: boolean;
}

export class SpriteAnimation {

    readonly frames: Sprite[];
    readonly fps: number;
    readonly loop: boolean;

    constructor(frames: Sprite[], fps: number, loop: boolean) {

        this.frames = frames;
        this.fps = fps;
        this.loop = loop;

    }

    get frameCount(): number {
        return this.frames.length;
    }

    get duration(): number {

        if (this.fps <= 0 || this.frames.length === 0)
            return 0;

        return this.frames.length / this.fps;

    }

    frameIndexAtTime(time: number): { index: number; finished: boolean } {

        const count = this.frames.length;

        if (count === 0)
            return { index: -1, finished: true };

        if (this.fps <= 0)
            return { index: 0, finished: true };

        const raw = time * this.fps;

        if (this.loop)
            return { index: Math.floor(raw) % count, finished: false };

        const index = Math.floor(raw);

        if (index >= count - 1)
            return { index: count - 1, finished: true };

        return { index, finished: false };

    }

    static fromRects(
        texture: Texture,
        rects: FrameRect[],
        fps: number,
        loop: boolean
    ): SpriteAnimation {

        const frames = rects.map((rect) => Sprite.fromRect(texture, rect.x, rect.y, rect.w, rect.h));

        return new SpriteAnimation(frames, fps, loop);

    }

    static fromGrid(
        texture: Texture,
        options: GridAnimationOptions
    ): SpriteAnimation {

        const frameWidth = options.frameWidth;
        const frameHeight = options.frameHeight;
        const count = options.count;
        const columns = options.columns ?? Math.max(1, Math.floor(texture.width / frameWidth));
        const startX = options.startX ?? 0;
        const startY = options.startY ?? 0;
        const spacingX = options.spacingX ?? 0;
        const spacingY = options.spacingY ?? 0;

        const frames: Sprite[] = [];

        for (let i = 0; i < count; i++) {

            const col = i % columns;
            const row = Math.floor(i / columns);

            const x = startX + col * (frameWidth + spacingX);
            const y = startY + row * (frameHeight + spacingY);

            frames.push(Sprite.fromRect(texture, x, y, frameWidth, frameHeight));

        }

        return new SpriteAnimation(frames, options.fps, options.loop);

    }

}