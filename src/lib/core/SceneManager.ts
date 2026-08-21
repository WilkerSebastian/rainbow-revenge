import type { GamaSource } from "./GamaSource";
import type { Scene } from "../scene/Scene";

export type SceneFactory = (width: number, height: number) => Scene;

export class SceneManager {

    private readonly game: GamaSource;

    private factories = new Map<string, SceneFactory>();

    private cache = new Map<string, Scene>();

    private activeName: string | null = null;

    constructor(game: GamaSource) {
        this.game = game;
    }

    get activeScene(): Scene | null {
        return this.game.activeScene;
    }

    get activeSceneName(): string | null {
        return this.activeName;
    }

    register(name: string, factory: SceneFactory): void {

        if (import.meta.env.DEV)
            import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Registrando cena de nome ${name}`));

        this.factories.set(name, factory);

        this.cache.delete(name);

    }

    change(name: string): Scene {

        const factory = this.factories.get(name);

        if (!factory) {

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Tentativa de mudança cena(${name}) regristo`));

            throw new Error(`Scene not registered: ${name}`);

        }

        let scene = this.cache.get(name);

        if (!scene) {

            scene = factory(this.game.width, this.game.height);

            this.cache.set(name, scene);

        }

        this.game.setScene(scene);

        this.activeName = name;

        if (import.meta.env.DEV)
            import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.success(`Troca de cena para ${name}`));

        return scene;

    }

    clearCache(name?: string): void {
        
        if (name) 
            this.cache.delete(name);
       
        else
            this.cache.clear();

    }

}