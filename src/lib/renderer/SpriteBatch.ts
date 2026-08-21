import { Camera2D } from "../camera/Camera2D";
import { Shader } from "./ColorShader";
import { Texture } from "./Texture";
import spriteFragmentSource from "../shaders/fragment/sprite.glsl"
import spriteVertexSource from "../shaders/vertex/sprite.glsl"

export class SpriteBatch {

    private readonly gl: WebGL2RenderingContext;
    private readonly shader: Shader;
    private readonly vao: WebGLVertexArrayObject;
    private readonly instanceBuffer: WebGLBuffer;
    private readonly maxInstances: number;
    private readonly instanceData: Float32Array;

    private instanceCount = 0;
    private currentTexture: Texture | null = null;
    private camera: Camera2D | null = null;

    public flash = 0;

    constructor(gl: WebGL2RenderingContext, maxInstances: number = 10000) {

        this.gl = gl;
        this.maxInstances = Math.max(1, maxInstances);
        this.instanceData = new Float32Array(this.maxInstances * 16);

        this.shader = new Shader(gl, spriteVertexSource, spriteFragmentSource);

        const quadVertices = new Float32Array([
            0, 0, 0, 0,
            1, 0, 1, 0,
            1, 1, 1, 1,
            0, 1, 0, 1,
        ]);

        const quadIndices = new Uint16Array([0, 1, 2, 0, 2, 3]);

        const vao = gl.createVertexArray();

        if (!vao) {

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao criar VAO em SpriteBatch.ts`));

            throw new Error("Failed to create VAO");

        }

        this.vao = vao;

        const baseBuffer = gl.createBuffer();

        if (!baseBuffer) {
         
            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao criar buffer base em SpriteBatch.ts`));

            throw new Error("Failed to create base buffer");

        }

        const instanceBuffer = gl.createBuffer();

        if (!instanceBuffer) { 

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao criar instancia buffer em SpriteBatch.ts`));

            throw new Error("Failed to create instance buffer");

        }   

        this.instanceBuffer = instanceBuffer;

        const indexBuffer = gl.createBuffer();

        if (!indexBuffer) {

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao criar index buffer em SpriteBatch.ts`));

            throw new Error("Failed to create index buffer");

        }

        gl.bindVertexArray(vao);

        gl.bindBuffer(gl.ARRAY_BUFFER, baseBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);

        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

        gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            this.instanceData.byteLength,
            gl.DYNAMIC_DRAW
        );

        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 64, 0);
        gl.vertexAttribDivisor(2, 1);

        gl.enableVertexAttribArray(3);
        gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 64, 16);
        gl.vertexAttribDivisor(3, 1);

        gl.enableVertexAttribArray(4);
        gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 64, 32);
        gl.vertexAttribDivisor(4, 1);

        gl.enableVertexAttribArray(5);
        gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 64, 48);
        gl.vertexAttribDivisor(5, 1);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, quadIndices, gl.STATIC_DRAW);

        gl.bindVertexArray(null);

        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        this.shader.use();
        this.shader.setInt("u_texture", 0);
        this.shader.setFloat("u_flash", 0);
        this.shader.unuse();

    }

    begin(camera: Camera2D): void {

        if (this.camera !== null)
            this.flush();

        this.camera = camera;
        this.currentTexture = null;
        this.instanceCount = 0;

        this.camera.update();

    }

    draw(
        texture: Texture,
        x: number,
        y: number,
        width: number,
        height: number,
        u0: number = 0,
        v0: number = 0,
        u1: number = 1,
        v1: number = 1,
        rotation: number = 0,
        r: number = 1,
        g: number = 1,
        b: number = 1,
        a: number = 1,
        flash: number = 0
    ): void {

        if (!this.camera)  {

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Begin deve ser chamado antes de draw`));

            throw new Error("SpriteBatch.begin must be called before draw");

        }

        if (this.currentTexture === null) 
            this.currentTexture = texture;

        else if (this.currentTexture !== texture) {

            this.flush();
            this.currentTexture = texture;

        }

        if (this.instanceCount >= this.maxInstances)
            this.flush();
        

        const offset = this.instanceCount * 16;
        const data = this.instanceData;

        data[offset] = x;
        data[offset + 1] = y;
        data[offset + 2] = width;
        data[offset + 3] = height;

        data[offset + 4] = u0;
        data[offset + 5] = v0;
        data[offset + 6] = u1;
        data[offset + 7] = v1;

        data[offset + 8] = r * a;
        data[offset + 9] = g * a;
        data[offset + 10] = b * a;
        data[offset + 11] = a;

        data[offset + 12] = rotation;
        data[offset + 13] = flash;
        data[offset + 14] = 0;
        data[offset + 15] = 0;

        this.instanceCount++;

    }

    end(): void {

        this.flush();

        this.camera = null;
        this.currentTexture = null;

    }

    flush(): void {

        if (this.instanceCount === 0) 
            return;

        if (!this.camera || !this.currentTexture) {

            this.instanceCount = 0;
            
            return;
        
        }

        this.camera.update();

        const gl = this.gl;

        gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
        gl.bufferSubData(
            gl.ARRAY_BUFFER,
            0,
            this.instanceData.subarray(0, this.instanceCount * 16)
        );

        this.shader.use();
        this.shader.setMat4("u_viewProjection", this.camera.viewProjection);
        this.shader.setFloat("u_flash", this.flash);
        this.shader.setInt("u_texture", 0);

        this.currentTexture.bind(0);

        gl.bindVertexArray(this.vao);
        gl.drawElementsInstanced(
            gl.TRIANGLES,
            6,
            gl.UNSIGNED_SHORT,
            0,
            this.instanceCount
        );
        gl.bindVertexArray(null);

        this.instanceCount = 0;

    }
    
}