export class Shader {

    private readonly gl: WebGL2RenderingContext;

    public readonly program: WebGLProgram;

    private readonly uniforms = new Map<string, WebGLUniformLocation | null>();

    constructor(
        gl: WebGL2RenderingContext,
        vertexSource: string,
        fragmentSource: string
    ) {

        this.gl = gl;

        const vertexShader = this.compile(gl.VERTEX_SHADER, vertexSource);
        const fragmentShader = this.compile(gl.FRAGMENT_SHADER, fragmentSource);

        this.program = this.link(vertexShader, fragmentShader);

        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);

    }

    use(): void {
        this.gl.useProgram(this.program);
    }

    unuse(): void {
        this.gl.useProgram(null);
    }

    delete(): void {
        this.gl.deleteProgram(this.program);
    }

    getAttribLocation(name: string): number {
        return this.gl.getAttribLocation(this.program, name);
    }

    getUniformLocation(name: string): WebGLUniformLocation | null {
        
        if (!this.uniforms.has(name)) {

            const location = this.gl.getUniformLocation(this.program, name);
        
            this.uniforms.set(name, location);
        
        }

        return this.uniforms.get(name) ?? null;
    
    }

    setInt(name: string, value: number): void {

        const location = this.getUniformLocation(name);

        if (location !== null) 
            this.gl.uniform1i(location, value);

    }

    setFloat(name: string, value: number): void {

        const location = this.getUniformLocation(name);

        if (location !== null) 
            this.gl.uniform1f(location, value);
        
    }

    setVec2(name: string, x: number, y: number): void {

        const location = this.getUniformLocation(name);

        if (location !== null) 
            this.gl.uniform2f(location, x, y);
        
    }

    setVec3(name: string, x: number, y: number, z: number): void {

        const location = this.getUniformLocation(name);

        if (location !== null) 
            this.gl.uniform3f(location, x, y, z);
        
    }

    setVec4(name: string, x: number, y: number, z: number, w: number): void {

        const location = this.getUniformLocation(name);

        if (location !== null) 
            this.gl.uniform4f(location, x, y, z, w);
        
    }

    setMat4(name: string, matrix: Float32Array): void {

        const location = this.getUniformLocation(name);

        if (location !== null) 
            this.gl.uniformMatrix4fv(location, false, matrix);
        
    }

    private compile(type: number, source: string): WebGLShader {

        const shader = this.gl.createShader(type);

        if (!shader)  {

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao criar shader ColorShaer`));

            throw new Error("Failed to create shader");

        }

        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);

        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {

            const info = this.gl.getShaderInfoLog(shader);

            this.gl.deleteShader(shader);

            if (type === this.gl.VERTEX_SHADER) {

                if (import.meta.env.DEV)
                    import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao compilar vertex Shader ${info}`));

                throw new Error(`Vertex shader compilation failed: ${info ?? ""}`);

            }
            

            if (type === this.gl.FRAGMENT_SHADER) {

                if (import.meta.env.DEV)
                    import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao compilar fragment Shader ${info}`));

                throw new Error(`Fragment shader compilation failed: ${info ?? ""}`);

            }

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao compilar shader ${info}`));

            throw new Error(`Shader compilation failed: ${info ?? ""}`);

        }

        return shader;

    }

    private link(
        vertexShader: WebGLShader,
        fragmentShader: WebGLShader
    ): WebGLProgram {

        const program = this.gl.createProgram();

        if (!program) {

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao criar programa WebGL`));

            throw new Error("Failed to create WebGL program");
        
        }

        this.gl.attachShader(program, vertexShader);
        this.gl.attachShader(program, fragmentShader);
        this.gl.linkProgram(program);

        if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {

            const info = this.gl.getProgramInfoLog(program);

            this.gl.deleteProgram(program);

            if (import.meta.env.DEV)
                import("../debug/DebugLog").then(({ DebugLog }) => DebugLog.error(`Falha ao linkar programa WebGL ${info}`));

            throw new Error(`WebGL program linking failed: ${info ?? ""}`);

        }

        return program;

    }
    
}