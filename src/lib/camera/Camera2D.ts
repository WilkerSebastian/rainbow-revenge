import {
    create,
    identity,
    invert,
    multiply,
    ortho,
    rotateZ,
    scale,
    transformVec4,
    translate,
} from "../math/matrix/Mat4";

export class Camera2D {

    public readonly projection = create();
    public readonly view = create();
    public readonly viewProjection = create();
    public readonly inverseViewProjection = create();

    private _x = 0;
    private _y = 0;
    private _zoom = 1;
    private _rotation = 0;
    private _originX = 0.5;
    private _originY = 0.5;

    private viewportWidth = 1;
    private viewportHeight = 1;
    private dirty = true;
    private tempVec4 = new Float32Array(4);

    constructor(viewportWidth: number, viewportHeight: number) {
        this.setViewport(viewportWidth, viewportHeight);
    }

    get x(): number {
        return this._x;
    }

    set x(value: number) {

        const safeValue = Number.isFinite(value) ? value : 0;

        if (this._x !== safeValue) {

            this._x = safeValue;

            this.dirty = true;

        }

    }

    get y(): number {
        return this._y;
    }

    set y(value: number) {

        const safeValue = Number.isFinite(value) ? value : 0;

        if (this._y !== safeValue) {

            this._y = safeValue;

            this.dirty = true;

        }

    }

    get zoom(): number {
        return this._zoom;
    }

    set zoom(value: number) {

        let safeValue = Number.isFinite(value) ? Math.abs(value) : 1;

        if (safeValue === 0) 
            safeValue = 0.000001;

        if (this._zoom !== safeValue) {

            this._zoom = safeValue;

            this.dirty = true;

        }

    }

    get rotation(): number {
        return this._rotation;
    }

    set rotation(value: number) {

        const safeValue = Number.isFinite(value) ? value : 0;

        if (this._rotation !== safeValue) {

            this._rotation = safeValue;

            this.dirty = true;

        }

    }

    get originX(): number {
        return this._originX;
    }

    set originX(value: number) {

        const safeValue = Number.isFinite(value) ? value : 0.5;

        if (this._originX !== safeValue) {

            this._originX = safeValue;

            this.dirty = true;

        }

    }

    get originY(): number {
        return this._originY;
    }

    set originY(value: number) {

        const safeValue = Number.isFinite(value) ? value : 0.5;

        if (this._originY !== safeValue) {

            this._originY = safeValue;

            this.dirty = true;

        }

    }

    get width(): number {
        return this.viewportWidth;
    }

    get height(): number {
        return this.viewportHeight;
    }

    setViewport(width: number, height: number): void {

        const safeWidth = Math.max(1, width);
        const safeHeight = Math.max(1, height);

        if (
            this.viewportWidth === safeWidth &&
            this.viewportHeight === safeHeight
        ) 
            return;

        this.viewportWidth = safeWidth;
        this.viewportHeight = safeHeight;

        ortho(this.projection, 0, safeWidth, safeHeight, 0, -1, 1);

        this.dirty = true;

    }

    setOrigin(originX: number, originY: number): void {
        this.originX = originX;
        this.originY = originY;
    }

    update(): void {

        if (!this.dirty) 
            return;

        identity(this.view);

        translate(
            this.view,
            this.view,
            this.viewportWidth * this._originX,
            this.viewportHeight * this._originY
        );

        scale(this.view, this.view, this._zoom, this._zoom);

        rotateZ(this.view, this.view, -this._rotation);

        translate(this.view, this.view, -this._x, -this._y);

        multiply(this.viewProjection, this.projection, this.view);

        invert(this.inverseViewProjection, this.viewProjection);

        this.dirty = false;

    }

    screenToWorld(
        out: Float32Array,
        screenX: number,
        screenY: number
    ): Float32Array {

        this.update();

        const ndcX = (screenX / this.viewportWidth) * 2 - 1;
        const ndcY = 1 - (screenY / this.viewportHeight) * 2;

        transformVec4(
            this.tempVec4,
            this.inverseViewProjection,
            ndcX,
            ndcY,
            0,
            1
        );

        const w = this.tempVec4[3] === 0 ? 1 : this.tempVec4[3];

        out[0] = this.tempVec4[0] / w;
        out[1] = this.tempVec4[1] / w;

        return out;

    }

    worldToScreen(
        out: Float32Array,
        worldX: number,
        worldY: number
    ): Float32Array {

        this.update();

        transformVec4(this.tempVec4, this.viewProjection, worldX, worldY, 0, 1);

        const w = this.tempVec4[3] === 0 ? 1 : this.tempVec4[3];

        const ndcX = this.tempVec4[0] / w;
        const ndcY = this.tempVec4[1] / w;

        out[0] = (ndcX + 1) * 0.5 * this.viewportWidth;
        out[1] = (1 - ndcY) * 0.5 * this.viewportHeight;

        return out;

    }
    
}