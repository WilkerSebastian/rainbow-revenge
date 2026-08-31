import type { Palette, PaletteSpriteData } from "../../@types";
import { Texture } from "./Texture";

export function createPaletteTexture(
    gl: WebGL2RenderingContext,
    palette: Palette,
    spriteData: PaletteSpriteData
): Texture {

    const { width, height, pixels } = spriteData;

    const rgba = new Uint8ClampedArray(width * height * 4);

    for (let i = 0; i < pixels.length; i++) {

        const paletteIndex = pixels[i];

        if (paletteIndex < 0 || paletteIndex >= palette.length) {

            rgba[i * 4] = 0;
            rgba[i * 4 + 1] = 0;
            rgba[i * 4 + 2] = 0;
            rgba[i * 4 + 3] = 0;

            continue;

        }

        const [r, g, b, a] = palette[paletteIndex];

        rgba[i * 4] = r;
        rgba[i * 4 + 1] = g;
        rgba[i * 4 + 2] = b;
        rgba[i * 4 + 3] = a;

    }

    const imageData = new ImageData(rgba, width, height);

    return new Texture(gl, imageData, width, height, {
        minFilter: gl.NEAREST,
        magFilter: gl.NEAREST
    });

}

export function createPaletteTextureSheet(
    gl: WebGL2RenderingContext,
    palette: Palette,
    sheetPixels: number[],
    sheetWidth: number,
    sheetHeight: number
): Texture {
    return createPaletteTexture(gl, palette, {
        width: sheetWidth,
        height: sheetHeight,
        pixels: sheetPixels
    });
}

export function extractSprite(
    sheet: PaletteSpriteData,
    x: number,
    y: number,
    width: number,
    height: number
): PaletteSpriteData {

    const pixels: number[] = [];

    for (let row = 0; row < height; row++)
        for (let col = 0; col < width; col++) {

            const srcIndex = (y + row) * sheet.width + (x + col);

            pixels.push(sheet.pixels[srcIndex] ?? 0);

        }

    return { width, height, pixels };
    
}