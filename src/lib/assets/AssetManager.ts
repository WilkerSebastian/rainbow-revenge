import { Texture } from "../renderer/Texture";

export interface TextureOptions {
    minFilter?: number;
    magFilter?: number;
    wrapS?: number;
    wrapT?: number;
}

export class AssetManager {

    private readonly gl: WebGL2RenderingContext;
    
    private textures = new Map<string, Texture>();
    private jsonAssets = new Map<string, unknown>();
    private loadingTextures = new Map<string, Promise<Texture>>();
    private loadingJson = new Map<string, Promise<unknown>>();

    constructor(gl: WebGL2RenderingContext) {
        this.gl = gl;
    }

    async loadTexture(
        key: string,
        url: string,
        options: TextureOptions = {}
    ): Promise<Texture> {

        const existing = this.textures.get(key);

        if (existing)
            return existing;

        const alreadyLoading = this.loadingTextures.get(key);

        if (alreadyLoading)
            return alreadyLoading;

        const promise = Texture.load(this.gl, url, options)
            .then((texture) => {

                this.textures.set(key, texture);
                this.loadingTextures.delete(key);

                return texture;

            })
            .catch((error) => {

                this.loadingTextures.delete(key);

                throw error;
            });

        this.loadingTextures.set(key, promise);

        return promise;

    }

    async loadJSON<T = unknown>(key: string, url: string): Promise<T> {

        const existing = this.jsonAssets.get(key);

        if (existing !== undefined)
            return existing as T;

        const alreadyLoading = this.loadingJson.get(key);

        if (alreadyLoading)
            return alreadyLoading as Promise<T>;

        const promise = fetch(url)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        `Failed to load JSON: ${url} (${response.status})`
                    );
                }

                return response.json();
            })
            .then((data) => {
                this.jsonAssets.set(key, data);
                this.loadingJson.delete(key);

                return data as T;
            })
            .catch((error) => {
                this.loadingJson.delete(key);

                throw error;
            });

        this.loadingJson.set(key, promise);

        return promise;

    }

    getTexture(key: string): Texture {

        const texture = this.textures.get(key);

        if (!texture)
            throw new Error(`Texture not loaded: ${key}`);

        return texture;

    }

    getJSON<T = unknown>(key: string): T {

        const data = this.jsonAssets.get(key);

        if (data === undefined)
            throw new Error(`JSON asset not loaded: ${key}`);
        
        return data as T;
    
    }

    hasTexture(key: string): boolean {
        return this.textures.has(key);
    }

    hasJSON(key: string): boolean {
        return this.jsonAssets.has(key);
    }

    disposeTexture(key: string): void {

        const texture = this.textures.get(key);

        if (texture) {

            texture.dispose();

            this.textures.delete(key);

        }

    }

    disposeAllTextures(): void {

        for (const texture of this.textures.values())
            texture.dispose();

        this.textures.clear();

    }

}