import { GamaSource } from "./lib/core/GamaSource";
import { Scene } from "./lib/scene/Scene";

const gamma = new GamaSource();

const scene = new Scene(gamma.width, gamma.height);

gamma.setScene(scene);
gamma.start();

export {};