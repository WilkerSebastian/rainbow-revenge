declare module 'roadroller' {
    export class Packer {
        constructor(
            inputs: Array<{
                data: string;
                type: 'js' | 'text';
                action: 'eval' | 'write' | 'window';
            }>,
            options?: Record<string, any>
        );
        optimize(level?: number): Promise<void>;
        makeBuild(): { firstLine: string; secondLine: string };
    }
}