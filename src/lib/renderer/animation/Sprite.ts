import type { Texture } from "../Texture";

export class Sprite {

    readonly texture: Texture;
    readonly u0: number;
    readonly v0: number;
    readonly u1: number;
    readonly v1: number;
    readonly width: number;
    readonly height: number;

    constructor(
        texture: Texture,
        u0: number,
        v0: number,
        u1: number,
        v1: number,
        width: number,
        height: number
    ) {

        this.texture = texture;
        this.u0 = u0;
        this.v0 = v0;
        this.u1 = u1;
        this.v1 = v1;
        this.width = width;
        this.height = height;

    }

    static fromRect(
        texture: Texture,
        x: number,
        y: number,
        width: number,
        height: number
    ): Sprite {

        const uv = texture.getUVRect(x, y, width, height);

        return new Sprite(
            texture,
            uv[0],
            uv[1],
            uv[2],
            uv[3],
            width,
            height
        );

    }
    
}