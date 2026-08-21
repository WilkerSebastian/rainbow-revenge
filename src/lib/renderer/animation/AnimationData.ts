import { SpriteAnimation } from "./SpriteAnimation";
import type { FrameRect } from "./SpriteAnimation";
import type { Texture } from "../Texture";

export interface AnimationData {
    frames: FrameRect[];
    fps: number;
    loop: boolean;
}

export interface SpriteSheetData {
    animations: Record<string, AnimationData>;
}

export function buildAnimationsFromData(
    texture: Texture,
    data: SpriteSheetData
): Map<string, SpriteAnimation> {

    const result = new Map<string, SpriteAnimation>();

    for (const name of Object.keys(data.animations)) {

        const animData = data.animations[name];

        result.set(
            name,
            SpriteAnimation.fromRects(
                texture,
                animData.frames,
                animData.fps,
                animData.loop
            )
        );

    }

    return result;

}