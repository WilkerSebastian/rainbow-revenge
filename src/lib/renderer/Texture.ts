export interface TextureOptions {
    minFilter?: number;
    magFilter?: number;
    wrapS?: number;
    wrapT?: number;
}

export class Texture {

    private readonly gl: WebGL2RenderingContext;

    public readonly glTexture: WebGLTexture;

    public readonly width: number;

    public readonly height: number;

    constructor(
        gl: WebGL2RenderingContext,
        source: TexImageSource,
        width: number,
        height: number,
        options: TextureOptions = {}
    ) {

        this.gl = gl;
        this.width = width;
        this.height = height;

        const glTexture = gl.createTexture();

        if (!glTexture) {

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao criar textura`));

            throw new Error("Failed to create WebGL texture");

        }

        this.glTexture = glTexture;

        gl.bindTexture(gl.TEXTURE_2D, glTexture);

        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            source
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MIN_FILTER,
            options.minFilter ?? gl.NEAREST
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MAG_FILTER,
            options.magFilter ?? gl.NEAREST
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_WRAP_S,
            options.wrapS ?? gl.CLAMP_TO_EDGE
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_WRAP_T,
            options.wrapT ?? gl.CLAMP_TO_EDGE
        );

    }

    static load(
        gl: WebGL2RenderingContext,
        url: string,
        options: TextureOptions = {}
    ): Promise<Texture> {
        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => {
                const texture = new Texture(
                    gl,
                    image,
                    image.naturalWidth,
                    image.naturalHeight,
                    options
                );

                resolve(texture);
            };

            image.onerror = () => {

                if (import.meta.env.DEV)
                    import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao carregar textura de ${url}`));

                reject(new Error(`Failed to load texture: ${url}`));
            };

            image.src = url;
        });
    }

    bind(unit: number = 0): void {

        this.gl.activeTexture(this.gl.TEXTURE0 + unit);

        this.gl.bindTexture(this.gl.TEXTURE_2D, this.glTexture);

    }

    getUVRect(
        x: number,
        y: number,
        width: number,
        height: number
    ): [number, number, number, number] {

        const u0 = x / this.width;
        const v0 = y / this.height;
        const u1 = (x + width) / this.width;
        const v1 = (y + height) / this.height;

        return [u0, v0, u1, v1];

    }

    dispose(): void {
        this.gl.deleteTexture(this.glTexture);
    }
    
}