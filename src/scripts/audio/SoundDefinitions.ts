import type { GameSoundName, SoundDefinition } from "../../@types";

export const GAME_SOUND_DEFINITIONS: Record<GameSoundName, SoundDefinition> = {
    play_card: {
        duration: 0.12,
        layers: [
            {
                type: "square",
                frequency: 800,
                frequencyEnd: 600,
                volume: 0.4,
                volumeEnd: 0
            },
            {
                type: "sine",
                frequency: 1200,
                frequencyEnd: 900,
                volume: 0.2,
                volumeEnd: 0
            }
        ]
    },
    discard_card: {
        duration: 0.15,
        layers: [
            {
                type: "triangle",
                frequency: 300,
                frequencyEnd: 180,
                volume: 0.5,
                volumeEnd: 0
            }
        ]
    },
    damage: {
        duration: 0.18,
        layers: [
            {
                type: "sawtooth",
                frequency: 150,
                frequencyEnd: 60,
                volume: 0.7,
                volumeEnd: 0
            },
            {
                type: "square",
                frequency: 80,
                frequencyEnd: 40,
                delay: 0.02,
                volume: 0.4,
                volumeEnd: 0
            }
        ]
    },
    heal: {
        duration: 0.25,
        layers: [
            {
                type: "sine",
                frequency: 400,
                frequencyEnd: 700,
                volume: 0.3,
                volumeEnd: 0
            },
            {
                type: "sine",
                frequency: 600,
                frequencyEnd: 1000,
                delay: 0.05,
                volume: 0.2,
                volumeEnd: 0
            }
        ]
    },
    death: {
        duration: 0.35,
        layers: [
            {
                type: "sawtooth",
                frequency: 250,
                frequencyEnd: 50,
                volume: 0.6,
                volumeEnd: 0
            },
            {
                type: "sine",
                frequency: 180,
                frequencyEnd: 30,
                delay: 0.05,
                volume: 0.4,
                volumeEnd: 0
            }
        ]
    },
    blessing: {
        duration: 0.4,
        layers: [
            {
                type: "sine",
                frequency: 500,
                frequencyEnd: 800,
                volume: 0.25,
                volumeEnd: 0
            },
            {
                type: "sine",
                frequency: 750,
                frequencyEnd: 1200,
                delay: 0.08,
                volume: 0.2,
                volumeEnd: 0
            },
            {
                type: "sine",
                frequency: 1000,
                frequencyEnd: 1600,
                delay: 0.16,
                volume: 0.15,
                volumeEnd: 0
            }
        ]
    },
    turn_start: {
        duration: 0.08,
        layers: [
            {
                type: "square",
                frequency: 1000,
                volume: 0.25,
                volumeEnd: 0
            }
        ]
    }
};