"use client";

import { lerEstado } from "./store";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !lerEstado().som) return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tom(freq: number, duracao: number, tipo: OscillatorType = "sine", volume = 0.2, atraso = 0) {
  const a = audio();
  if (!a) return;
  try {
    const inicio = a.currentTime + atraso;
    const osc = a.createOscillator();
    const ganho = a.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, inicio);
    ganho.gain.setValueAtTime(volume, inicio);
    ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    osc.connect(ganho).connect(a.destination);
    osc.start(inicio);
    osc.stop(inicio + duracao + 0.02);
  } catch {
    // sem som, sem drama
  }
}

export function vibrar(padrao: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(padrao);
  } catch {
    // alguns navegadores bloqueiam
  }
}

export const som = {
  /** destrava o áudio no iOS: chame num clique */
  destravar() {
    audio();
  },
  clique() {
    tom(660, 0.06, "triangle", 0.08);
  },
  tique() {
    tom(880, 0.08, "square", 0.08);
  },
  fimDoTempo() {
    tom(523, 0.18, "square", 0.18);
    tom(392, 0.18, "square", 0.18, 0.2);
    tom(262, 0.45, "square", 0.2, 0.4);
    vibrar([300, 120, 300, 120, 500]);
  },
  acerto() {
    tom(660, 0.1, "triangle", 0.15);
    tom(880, 0.18, "triangle", 0.15, 0.1);
  },
  erro() {
    tom(200, 0.3, "sawtooth", 0.12);
    vibrar(120);
  },
  buzina() {
    tom(150, 0.6, "sawtooth", 0.3);
    tom(155, 0.6, "square", 0.15);
    vibrar([400]);
  },
  vitoria() {
    [523, 659, 784, 1047].forEach((f, i) => tom(f, 0.25, "triangle", 0.15, i * 0.12));
  },
  explosao() {
    const a = audio();
    vibrar([600, 100, 400]);
    if (!a) return;
    try {
      const dur = 1.2;
      const buffer = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
      const dados = buffer.getChannelData(0);
      for (let i = 0; i < dados.length; i++) {
        dados[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dados.length, 2.5);
      }
      const fonte = a.createBufferSource();
      fonte.buffer = buffer;
      const filtro = a.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.value = 900;
      const ganho = a.createGain();
      ganho.gain.value = 0.9;
      fonte.connect(filtro).connect(ganho).connect(a.destination);
      fonte.start();
    } catch {
      // ok
    }
  },
};
