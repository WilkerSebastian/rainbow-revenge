export type AnchorPreset =
    | "top-left"
    | "top-center"
    | "top-right"
    | "middle-left"
    | "center"
    | "middle-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right";

export interface AnchorValues {
    anchorX: number;
    anchorY: number;
    pivotX: number;
    pivotY: number;
}

const PRESETS: Record<AnchorPreset, AnchorValues> = {
    "top-left": { anchorX: 0, anchorY: 0, pivotX: 0, pivotY: 0 },
    "top-center": { anchorX: 0.5, anchorY: 0, pivotX: 0.5, pivotY: 0 },
    "top-right": { anchorX: 1, anchorY: 0, pivotX: 1, pivotY: 0 },
    "middle-left": { anchorX: 0, anchorY: 0.5, pivotX: 0, pivotY: 0.5 },
    center: { anchorX: 0.5, anchorY: 0.5, pivotX: 0.5, pivotY: 0.5 },
    "middle-right": { anchorX: 1, anchorY: 0.5, pivotX: 1, pivotY: 0.5 },
    "bottom-left": { anchorX: 0, anchorY: 1, pivotX: 0, pivotY: 1 },
    "bottom-center": { anchorX: 0.5, anchorY: 1, pivotX: 0.5, pivotY: 1 },
    "bottom-right": { anchorX: 1, anchorY: 1, pivotX: 1, pivotY: 1 },
};

export function getAnchorPreset(preset: AnchorPreset): AnchorValues {
    return PRESETS[preset];
}