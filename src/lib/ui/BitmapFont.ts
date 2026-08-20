import type { Texture } from "../renderer/Texture";
import type { SpriteBatch } from "../renderer/SpriteBatch";

export type TextAlign = "left" | "center" | "right";

export interface GlyphDefinition {
    char: string;
    x: number;
    y: number;
    width: number;
    height: number;
    xoffset: number;
    yoffset: number;
    xadvance: number;
}

export interface Glyph {
    char: string;
    x: number;
    y: number;
    width: number;
    height: number;
    xoffset: number;
    yoffset: number;
    xadvance: number;
    u0: number;
    v0: number;
    u1: number;
    v1: number;
}

export interface BitmapFontDrawOptions {
    scale?: number;
    align?: TextAlign;
    r?: number;
    g?: number;
    b?: number;
    a?: number;
}

export class BitmapFont {

    readonly texture: Texture;

    lineHeight: number;

    spaceAdvance: number;

    private glyphs = new Map<string, Glyph>();

    constructor(
        texture: Texture,
        lineHeight: number,
        glyphDefinitions: GlyphDefinition[],
        spaceAdvance?: number
    ) {

        this.texture = texture;
        this.lineHeight = lineHeight;

        for (const definition of glyphDefinitions) {

            const uv = texture.getUVRect(
                definition.x,
                definition.y,
                definition.width,
                definition.height
            );

            this.glyphs.set(definition.char, {
                char: definition.char,
                x: definition.x,
                y: definition.y,
                width: definition.width,
                height: definition.height,
                xoffset: definition.xoffset,
                yoffset: definition.yoffset,
                xadvance: definition.xadvance,
                u0: uv[0],
                v0: uv[1],
                u1: uv[2],
                v1: uv[3],
            });

        }

        const spaceGlyph = this.glyphs.get(" ");

        this.spaceAdvance = spaceAdvance ?? spaceGlyph?.xadvance ?? lineHeight * 0.5;

    }

    getGlyph(char: string): Glyph | undefined {
        return this.glyphs.get(char);
    }

    measureLine(line: string, scale: number = 1): number {

        if (scale <= 0)
            return 0;

        let cursorX = 0;

        for (const char of line) {

            if (char === " ") {

                cursorX += this.spaceAdvance * scale;

                continue;

            }

            const glyph = this.glyphs.get(char);

            if (!glyph) {

                cursorX += this.spaceAdvance * scale;

                continue;

            }

            cursorX += glyph.xadvance * scale;

        }

        return cursorX;

    }

    measure(text: string, scale: number = 1): {
        width: number;
        height: number;
    } {

        if (scale <= 0 || text.length === 0)
            return { width: 0, height: 0 };

        const lines = text.split("\n");

        let width = 0;

        for (const line of lines)
            width = Math.max(width, this.measureLine(line, scale));

        const height = lines.length * this.lineHeight * scale;

        return { width, height };

    }

    draw(
        batch: SpriteBatch,
        text: string,
        x: number,
        y: number,
        options: BitmapFontDrawOptions = {}
    ): void {

        const scale = options.scale ?? 1;
        const align = options.align ?? "left";
        const r = options.r ?? 1;
        const g = options.g ?? 1;
        const b = options.b ?? 1;
        const a = options.a ?? 1;

        if (scale <= 0 || text.length === 0)
            return;

        const lines = text.split("\n");

        let lineY = y;

        for (const line of lines) {

            let cursorX = x;

            if (align !== "left") {

                const lineWidth = this.measureLine(line, scale);

                if (align === "center")
                    cursorX -= lineWidth * 0.5;
                
                else if (align === "right")
                    cursorX -= lineWidth;

            }

            for (const char of line) {

                if (char === " ") {

                    cursorX += this.spaceAdvance * scale;

                    continue;

                }

                const glyph = this.glyphs.get(char);

                if (!glyph) {

                    cursorX += this.spaceAdvance * scale;

                    continue;

                }

                const glyphWidth = glyph.width * scale;
                const glyphHeight = glyph.height * scale;

                const glyphX = cursorX + glyph.xoffset * scale + glyphWidth * 0.5;

                const glyphY = lineY + glyph.yoffset * scale + glyphHeight * 0.5;

                batch.draw(
                    this.texture,
                    glyphX,
                    glyphY,
                    glyphWidth,
                    glyphHeight,
                    glyph.u0,
                    glyph.v0,
                    glyph.u1,
                    glyph.v1,
                    0,
                    r,
                    g,
                    b,
                    a
                );

                cursorX += glyph.xadvance * scale;

            }

            lineY += this.lineHeight * scale;

        }

    }

}