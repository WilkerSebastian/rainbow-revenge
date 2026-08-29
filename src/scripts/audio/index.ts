import type { GameSoundName } from "../../@types";
import { AudioManager } from "../../lib/audio/AudioManager";
import { GAME_SOUND_DEFINITIONS } from "./SoundDefinitions";

const audioManager = new AudioManager();

let soundsRegistered = false;

function ensureRegistered(): void {

    if (soundsRegistered)
        return;

    for (const [name, definition] of Object.entries(GAME_SOUND_DEFINITIONS))
        audioManager.registerSound(name, definition);

    soundsRegistered = true;

    if (import.meta.env.DEV)
        import("../../lib/debug/DebugLog").then(({ DebugLog }) => DebugLog.info(`${Object.keys(GAME_SOUND_DEFINITIONS).length} sons registrados`));

}

export function initGameAudio(): void {

    audioManager.init();

    ensureRegistered();

}

export function playGameSound(name: GameSoundName): void {

    ensureRegistered();

    audioManager.play(name);

}

export function setGameVolume(volume: number): void {
    audioManager.setVolume(volume);
}

export { audioManager };