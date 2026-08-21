import { SpriteBatch } from "../renderer/SpriteBatch";
import { Input } from "../input/Input";
import { Scene } from "../scene/Scene";

export class GamaSource {

    public readonly canvas: HTMLCanvasElement;
    public readonly gl: WebGL2RenderingContext;
    public readonly batch: SpriteBatch;
    public readonly input: Input;

    private fixedDelta = 0.02;

    private scene: Scene | null = null;
    private accumulator = 0;
    private lastTime = 0;
    private running = false;
    private rafId = 0;

    private _deltaTime = 0;
    private _elapsedTime = 0;

    constructor(parentSelector: string = "#app") {

        const parent = document.querySelector<HTMLElement>(parentSelector) ?? document.body;

        const canvas = document.createElement("canvas");

        canvas.style.display = "block";
        canvas.style.width = "100%";
        canvas.style.height = "100%";

        parent.innerHTML = "";
        parent.appendChild(canvas);

        this.canvas = canvas;

        const gl = canvas.getContext("webgl2", {
            alpha: false,
            antialias: false,
            depth: false,
            stencil: false,
            premultipliedAlpha: true,
            powerPreference: "high-performance",
        });

        if (!gl) { 
            
            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error("WebGL2 não é suportado pelo navegador"));

            throw new Error("WebGL2 não é suportado pelo navegador");

        }

        this.gl = gl;

        this.batch = new SpriteBatch(gl);

        this.input = new Input();
        this.input.attach(canvas);

        window.addEventListener("resize", this.onResize);

        this.resize();

    }

    get width(): number {
        return this.canvas.width;
    }

    get height(): number {
        return this.canvas.height;
    }

    get deltaTime(): number {
        return this._deltaTime;
    }

    get elapsedTime(): number {
        return this._elapsedTime;
    }

    get activeScene(): Scene | null {
        return this.scene;
    }

    setScene(scene: Scene): void {

        if (this.scene)
            this.scene.input = null;

        this.scene = scene;

        scene.input = this.input;
        
        scene.setViewport(this.width, this.height);

    }

    start(): void {

        if (this.running)
            return;

        this.running = true;
        this.lastTime = 0;
        this.accumulator = 0;

        this.rafId = requestAnimationFrame(this.loop);

        if (import.meta.env.DEV)
            import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Iniciando jogo com requestAnimation ${this.rafId}`));

    }

    stop(): void {

        if (!this.running)
            return;

        if (import.meta.env.DEV)
            import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Interrompendo jogo com requestAnimation ${this.rafId}`));

        this.running = false;

        cancelAnimationFrame(this.rafId);

    }

    dispose(): void {

        this.stop();

        window.removeEventListener("resize", this.onResize);

        this.input.detach();

    }

    private onResize = (): void => {
        this.resize();
    };

    private resize(): void {

        const width = this.canvas.clientWidth || window.innerWidth;
        const height = this.canvas.clientHeight || window.innerHeight;

        if (import.meta.env.DEV)
            import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`Aconteceu rezise largura(${width}px) e altura(${height}px)`));

        if (this.canvas.width !== width || this.canvas.height !== height) {
            this.canvas.width = width;
            this.canvas.height = height;
        }

        this.gl.viewport(0, 0, width, height);

        if (this.scene) 
            this.scene.setViewport(width, height);

    }

    private loop = (currentTime: number): void => {

        if (!this.running)
            return;

        const timeInSeconds = currentTime / 1000;

        if (this.lastTime === 0)
            this.lastTime = timeInSeconds;

        let frameDelta = timeInSeconds - this.lastTime;

        this.lastTime = timeInSeconds;

        if (frameDelta < 0)
            frameDelta = 0;

        frameDelta = Math.min(frameDelta, 0.25);

        this._deltaTime = frameDelta;
        this._elapsedTime += frameDelta;
        this.accumulator += frameDelta;

        while (this.accumulator >= this.fixedDelta) {

            if (this.scene)
                this.scene.fixedUpdate(this.fixedDelta);

            this.accumulator -= this.fixedDelta;

        }

        if (this.scene)
            this.scene.update(frameDelta);

        this.render();

        this.input.endFrame();

        this.rafId = requestAnimationFrame(this.loop);

    };

    private render(): void {

        const gl = this.gl;

        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        if (this.scene)
            this.scene.draw(this.batch);

    }

}