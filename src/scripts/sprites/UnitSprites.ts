import type { PaletteSpriteData, UnitType } from "../../@types";


function generatePlaceholder(width: number, height: number, fillIndex: number, borderIndex: number): PaletteSpriteData {
    
    const pixels: number[] = [];

    for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {

            const isBorder = x === 0 || y === 0 || x === width - 1 || y === height - 1;

            const isInner = x > 1 && y > 1 && x < width - 2 && y < height - 2;

            pixels.push(isBorder ? borderIndex : isInner ? fillIndex : 1);
            
        }

    return { width, height, pixels };

}

export const UNIT_SPRITE_DATA: Record<UnitType, PaletteSpriteData> = {
    warrior: generatePlaceholder(14, 18, 2, 11),
    archer: generatePlaceholder(12, 18, 3, 12),
    knight: generatePlaceholder(16, 18, 4, 13),
    unicorn: generatePlaceholder(12, 20, 5, 14),
    boss: generatePlaceholder(22, 24, 6, 15)
};