export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export function createRect(
    x: number,
    y: number,
    width: number,
    height: number
): Rect {
    return { x, y, width, height };
}

export function createRectFromCenter(
    centerX: number,
    centerY: number,
    width: number,
    height: number
): Rect {
    return {
        x: centerX - width * 0.5,
        y: centerY - height * 0.5,
        width,
        height,
    };
}

export function copyRect(out: Rect, rect: Rect): Rect {

    out.x = rect.x;
    out.y = rect.y;
    out.width = rect.width;
    out.height = rect.height;

    return out;

}

export function setRect(
    out: Rect,
    x: number,
    y: number,
    width: number,
    height: number
): Rect {

    out.x = x;
    out.y = y;
    out.width = width;
    out.height = height;

    return out;

}

export function setRectFromCenter(
    out: Rect,
    centerX: number,
    centerY: number,
    width: number,
    height: number
): Rect {

    out.x = centerX - width * 0.5;
    out.y = centerY - height * 0.5;
    out.width = width;
    out.height = height;

    return out;

}

export function pointInRect(
    pointX: number,
    pointY: number,
    rect: Rect
): boolean {
    return (
        pointX >= rect.x &&
        pointX <= rect.x + rect.width &&
        pointY >= rect.y &&
        pointY <= rect.y + rect.height
    );
}

export function rectIntersectsRect(a: Rect, b: Rect): boolean {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

export function rectContainsRect(outer: Rect, inner: Rect): boolean {
    return (
        inner.x >= outer.x &&
        inner.y >= outer.y &&
        inner.x + inner.width <= outer.x + outer.width &&
        inner.y + inner.height <= outer.y + outer.height
    );
}

export function getIntersection(out: Rect, a: Rect, b: Rect): boolean {

    const left = Math.max(a.x, b.x);
    const top = Math.max(a.y, b.y);
    const right = Math.min(a.x + a.width, b.x + b.width);
    const bottom = Math.min(a.y + a.height, b.y + b.height);

    const width = right - left;
    const height = bottom - top;

    if (width <= 0 || height <= 0) 
        return false;

    out.x = left;
    out.y = top;
    out.width = width;
    out.height = height;

    return true;

}

export function offsetRect(
    out: Rect,
    rect: Rect,
    offsetX: number,
    offsetY: number
): Rect {

    out.x = rect.x + offsetX;
    out.y = rect.y + offsetY;
    out.width = rect.width;
    out.height = rect.height;

    return out;

}

export function expandRect(out: Rect, rect: Rect, amount: number): Rect {

    out.x = rect.x - amount;
    out.y = rect.y - amount;
    out.width = rect.width + amount * 2;
    out.height = rect.height + amount * 2;

    return out;

}

export function scaleRectAroundCenter(
    out: Rect,
    rect: Rect,
    scaleX: number,
    scaleY: number
): Rect {

    const centerX = rect.x + rect.width * 0.5;
    const centerY = rect.y + rect.height * 0.5;

    const width = rect.width * scaleX;
    const height = rect.height * scaleY;

    out.x = centerX - width * 0.5;
    out.y = centerY - height * 0.5;
    out.width = width;
    out.height = height;

    return out;
    
}