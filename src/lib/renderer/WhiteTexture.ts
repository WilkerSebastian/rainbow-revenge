import { Texture } from "./Texture";

export function createWhiteTexture(gl: WebGL2RenderingContext): Texture {

    const pixels = new Uint8ClampedArray([255, 255, 255, 255]);

    const imageData = new ImageData(pixels, 1, 1);

    return new Texture(gl, imageData, 1, 1);
    
}