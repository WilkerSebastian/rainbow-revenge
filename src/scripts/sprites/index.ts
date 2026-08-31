import type { UnitType } from "../../@types";
import { createPaletteTexture } from "../../lib/renderer/PaletteTexture";
import type { Texture } from "../../lib/renderer/Texture";
import { GAME_PALETTE } from "./palette";
import { UNIT_SPRITE_DATA } from "./UnitSprites";

const textureCache = new Map<UnitType, Texture>();

export function getUnitTexture(gl: WebGL2RenderingContext, type: UnitType): Texture {

    const cached = textureCache.get(type);
    
    if (cached)
        return cached;

    const spriteData = UNIT_SPRITE_DATA[type];
    
    const texture = createPaletteTexture(gl, GAME_PALETTE, spriteData);
    
    textureCache.set(type, texture);
    
    return texture;

}

export function disposeAllUnitTextures(): void {

    for (const texture of textureCache.values())
        texture.dispose();

    textureCache.clear();

}