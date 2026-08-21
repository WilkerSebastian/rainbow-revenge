import type { DebugDraw } from "./DebugDraw";

let debugDraw: DebugDraw | null = null;

export function setDebugDraw(instance: DebugDraw | null): void {
    debugDraw = instance;
}

export function getDebugDraw(): DebugDraw | null {
    return debugDraw;
}