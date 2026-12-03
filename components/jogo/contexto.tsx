"use client";

import { createContext, useContext } from "react";
import type { ConfigJogo, JogoInfo, ResultadoJogo, ValorExtra } from "@/games/tipos";
import type { Jogador } from "@/lib/store";
import { embaralhar } from "@/lib/util";

export interface Time {
  id: string;
  nome: string;
  emoji: string;
  cor: string;
  jogadores: Jogador[];
}

export const MODELOS_TIMES = [
  { nome: "Time Pipoca", emoji: "🍿", cor: "#ffc23d" },
  { nome: "Time Milho", emoji: "🌽", cor: "#84cc16" },
  { nome: "Time Caramelo", emoji: "🍯", cor: "#f97316" },
  { nome: "Time Manteiga", emoji: "🧈", cor: "#38bdf8" },
];

export interface ContextoJogoValor {
  info: JogoInfo;
  /** participantes desta partida, na ordem da roda */
  jogadores: Jogador[];
  config: ConfigJogo;
  times: Time[];
  finalizar: (resultado: ResultadoJogo) => void;
}

export const ContextoJogo = createContext<ContextoJogoValor | null>(null);

export function useJogo() {
  const ctx = useContext(ContextoJogo);
  if (!ctx) throw new Error("useJogo precisa estar dentro do GameShell");
  return ctx;
}

export function lerExtra<T extends ValorExtra>(config: ConfigJogo, chave: string, padrao: T): T {
  const v = config.extras[chave];
  return (v === undefined ? padrao : v) as T;
}

export function distribuirTimes(ids: string[], numTimes: number): string[][] {
  const times: string[][] = Array.from({ length: numTimes }, () => []);
  embaralhar(ids).forEach((id, i) => times[i % numTimes].push(id));
  return times;
}

export function montarTimes(config: ConfigJogo, jogadores: Jogador[]): Time[] {
  if (!config.modoTimes) return [];
  const porId = new Map(jogadores.map((j) => [j.id, j]));
  return config.times.map((ids, i) => ({
    id: `time-${i}`,
    ...MODELOS_TIMES[i % MODELOS_TIMES.length],
    jogadores: ids.map((id) => porId.get(id)).filter((j): j is Jogador => !!j),
  }));
}

/** Converte pontos por time em pontos por jogador (cada integrante recebe os pontos do time) */
export function pontosDosTimes(times: Time[], pontosTime: Record<string, number>) {
  const pontos: Record<string, number> = {};
  for (const t of times) for (const j of t.jogadores) pontos[j.id] = pontosTime[t.id] ?? 0;
  return pontos;
}
