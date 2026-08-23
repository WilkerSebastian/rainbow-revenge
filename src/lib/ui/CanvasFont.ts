import { BitmapFont } from "./BitmapFont";
import type { GlyphDefinition } from "./BitmapFont";
import { Texture } from "../renderer/Texture";

export interface CanvasFontOptions {
    fontSize?: number;
    fontFamily?: number;
    characters?: string;
    padding?: number;
    canvasWidth?: number;
    canvasHeight?: number;
}

export function createCanvasFont(
    gl: WebGL2RenderingContext,
    options: CanvasFontOptions = {}
): BitmapFont {
    
    const fontSize = options.fontSize ?? 24;

    const fontFamily = options.fontFamily ?? "monospace";
    
    const characters = options.characters ?? " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~";
    
    const padding = options.padding ?? 2;
    
    const canvasWidth = options.canvasWidth ?? 512;
    
    const canvasHeight = options.canvasHeight ?? 512;

    const canvas = document.createElement("canvas");

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const ctx = canvas.getContext("2d");

    if (!ctx) {

        if (import.meta.env.DEV)
            import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao criar canvas na fonte`));

        throw new Error("Failed to create 2D context");

    }

    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.textBaseline = "top";
    ctx.fillStyle = "#fff";

    const lineHeight = Math.ceil(fontSize * 1.25);
    const rowHeight = lineHeight + padding * 2;

    const definitions: GlyphDefinition[] = [];

    let x = padding;
    let y = padding;

    for (const char of characters) {

        const metrics = ctx.measureText(char);

        const glyphWidth = Math.max(1, Math.ceil(metrics.width));
        const glyphHeight = lineHeight;

        const cellWidth = glyphWidth + padding * 2;
        const cellHeight = glyphHeight + padding * 2;

        if (x + cellWidth > canvasWidth) {

            x = padding;
            y += rowHeight;

        }

        if (y + cellHeight > canvasHeight)
            break;

        ctx.fillText(char, x + padding, y + padding);

        definitions.push({
            char,
            x,
            y,
            width: cellWidth,
            height: cellHeight,
            xoffset: -padding,
            yoffset: -padding,
            xadvance: glyphWidth,
        });

        x += cellWidth;

    }

    const texture = new Texture(gl, canvas, canvasWidth, canvasHeight, {
        minFilter: gl.LINEAR,
        magFilter: gl.LINEAR,
    });

    return new BitmapFont(texture, lineHeight, definitions);
    
}