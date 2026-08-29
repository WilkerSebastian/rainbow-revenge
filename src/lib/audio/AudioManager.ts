import type { SoundDefinition, SoundLayer } from "../../@types";

export class AudioManager {

    private context: AudioContext | null = null;
    private buffers = new Map<string, AudioBuffer>();
    private masterVolume: number = 0.5;
    private initialized: boolean = false;
    private sampleRate: number;

    constructor(sampleRate: number = 22050) {
        this.sampleRate = sampleRate;
    }

    public init(): void {

        if (this.initialized)
            return;

        this.context = new AudioContext({ sampleRate: this.sampleRate });

        this.initialized = true;

    }

    public registerSound(name: string, definition: SoundDefinition): void {

        if (!this.initialized)
            this.init();

        if (!this.context)
            return;

        const buffer = this.renderSound(definition);

        this.buffers.set(name, buffer);

    }

    public play(name: string): void {

        if (!this.initialized)
            this.init();

        if (!this.context)
            return;

        if (this.context.state === "suspended")
            this.context.resume();

        const buffer = this.buffers.get(name);

        if (!buffer)
            return;

        const source = this.context.createBufferSource();
        source.buffer = buffer;

        const gain = this.context.createGain();
        gain.gain.value = this.masterVolume;

        source.connect(gain);

        gain.connect(this.context.destination);

        source.start(0);

    }

    public hasSound(name: string): boolean {
        return this.buffers.has(name);
    }

    public setVolume(volume: number): void {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }

    public getVolume(): number {
        return this.masterVolume;
    }

    public dispose(): void {

        this.context?.close();

        this.context = null;

        this.buffers.clear();

        this.initialized = false;

    }

    private renderSound(definition: SoundDefinition): AudioBuffer {

        const totalSamples = Math.ceil(definition.duration * this.sampleRate);

        const buffer = this.context!.createBuffer(1, totalSamples, this.sampleRate);

        const data = buffer.getChannelData(0);

        for (const layer of definition.layers)
            this.renderLayer(data, layer, definition.duration);

        this.normalize(data);

        return buffer;

    }

    private renderLayer(
        data: Float32Array,
        layer: SoundLayer,
        totalDuration: number
    ): void {

        const delay = layer.delay ?? 0;

        const duration = layer.duration ?? (totalDuration - delay);

        const startSample = Math.floor(delay * this.sampleRate);

        const endSample = Math.min(
            data.length,
            Math.floor((delay + duration) * this.sampleRate)
        );

        const freqStart = layer.frequency;

        const freqEnd = layer.frequencyEnd ?? freqStart;

        const volStart = layer.volume;

        const volEnd = layer.volumeEnd ?? volStart;

        for (let i = startSample; i < endSample; i++) {

            const t = (i - startSample) / this.sampleRate;

            const progress = duration > 0 ? (i - startSample) / (endSample - startSample) : 1;

            const frequency = freqStart + (freqEnd - freqStart) * progress;

            const volume = volStart + (volEnd - volStart) * progress;

            const sample = this.oscillate(layer.type, t, frequency) * volume;

            data[i] += sample;

        }

    }

    private oscillate(type: OscillatorType, time: number, frequency: number): number {

        const phase = time * frequency;

        switch (type) {

            case "sine":
                return Math.sin(phase * Math.PI * 2);

            case "square":
                return Math.sign(Math.sin(phase * Math.PI * 2));

            case "sawtooth":
                return 2 * (phase - Math.floor(phase + 0.5));

            case "triangle":
                return 2 * Math.abs(2 * (phase - Math.floor(phase + 0.5))) - 1;

            default:
                return 0;

        }

    }

    private normalize(data: Float32Array): void {

        let max = 0;
        
        for (let i = 0; i < data.length; i++) {

            const abs = Math.abs(data[i]);

            if (abs > max)
                max = abs;

        }

        if (max === 0)
            return;

        const scale = 0.9 / max;

        for (let i = 0; i < data.length; i++)
            data[i] *= scale;

    }

}