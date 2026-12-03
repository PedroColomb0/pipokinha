"use client";

import { useSyncExternalStore } from "react";
import type { ConfigJogo } from "@/games/tipos";
import { gerarId } from "./util";

export const MAX_JOGADORES = 20;

export const CORES = [
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
  "#ef4444",
  "#84cc16",
  "#10b981",
  "#0ea5e9",
  "#8b5cf6",
  "#f59e0b",
  "#fb7185",
  "#2dd4bf",
  "#c084fc",
];

export interface Jogador {
  id: string;
  nome: string;
  cor: string;
}

export interface Estado {
  jogadores: Jogador[];
  placar: Record<string, number>;
  partidas: number;
  configs: Record<string, ConfigJogo>;
  som: boolean;
}

const CHAVE = "pipokinha:v1";

const VAZIO: Estado = { jogadores: [], placar: {}, partidas: 0, configs: {}, som: true };

let estado: Estado | null = null;
const ouvintes = new Set<() => void>();

function carregar(): Estado {
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    if (!bruto) return VAZIO;
    const dados = JSON.parse(bruto) as Partial<Estado>;
    return {
      jogadores: Array.isArray(dados.jogadores) ? dados.jogadores : [],
      placar: dados.placar && typeof dados.placar === "object" ? dados.placar : {},
      partidas: typeof dados.partidas === "number" ? dados.partidas : 0,
      configs: dados.configs && typeof dados.configs === "object" ? dados.configs : {},
      som: typeof dados.som === "boolean" ? dados.som : true,
    };
  } catch {
    return VAZIO;
  }
}

function salvar(e: Estado) {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {
    // modo anônimo / armazenamento cheio: segue o jogo sem salvar
  }
}

export function lerEstado(): Estado {
  if (typeof window === "undefined") return VAZIO;
  if (!estado) estado = carregar();
  return estado;
}

function atualizar(fn: (e: Estado) => Estado) {
  estado = fn(lerEstado());
  salvar(estado);
  ouvintes.forEach((o) => o());
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  const aoMudarStorage = (ev: StorageEvent) => {
    if (ev.key !== CHAVE) return;
    estado = carregar();
    ouvintes.forEach((o) => o());
  };
  window.addEventListener("storage", aoMudarStorage);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("storage", aoMudarStorage);
  };
}

export function useEstado<T>(seletor: (e: Estado) => T): T {
  return useSyncExternalStore(
    assinar,
    () => seletor(lerEstado()),
    () => seletor(VAZIO),
  );
}

export function useJogadores() {
  return useEstado((e) => e.jogadores);
}

const nadaAssinar = () => () => {};
/** true depois que o app já leu o localStorage (evita piscar "nenhum jogador") */
export function useHidratado() {
  return useSyncExternalStore(
    nadaAssinar,
    () => true,
    () => false,
  );
}

function corLivre(jogadores: Jogador[], evitar?: string) {
  const usadas = new Set(jogadores.map((j) => j.cor));
  const livres = CORES.filter((c) => !usadas.has(c) && c !== evitar);
  const opcoes = livres.length ? livres : CORES.filter((c) => c !== evitar);
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}

export const acoes = {
  adicionarJogador(nome: string) {
    const limpo = nome.trim().slice(0, 24);
    if (!limpo) return;
    atualizar((e) => {
      if (e.jogadores.length >= MAX_JOGADORES) return e;
      return {
        ...e,
        jogadores: [...e.jogadores, { id: gerarId(), nome: limpo, cor: corLivre(e.jogadores) }],
      };
    });
  },
  renomearJogador(id: string, nome: string) {
    const limpo = nome.trim().slice(0, 24);
    if (!limpo) return;
    atualizar((e) => ({
      ...e,
      jogadores: e.jogadores.map((j) => (j.id === id ? { ...j, nome: limpo } : j)),
    }));
  },
  trocarCor(id: string) {
    atualizar((e) => ({
      ...e,
      jogadores: e.jogadores.map((j) =>
        j.id === id ? { ...j, cor: corLivre(e.jogadores, j.cor) } : j,
      ),
    }));
  },
  removerJogador(id: string) {
    atualizar((e) => {
      const placar = { ...e.placar };
      delete placar[id];
      return { ...e, jogadores: e.jogadores.filter((j) => j.id !== id), placar };
    });
  },
  somarPontos(pontos: Record<string, number>) {
    atualizar((e) => {
      const placar = { ...e.placar };
      for (const [id, p] of Object.entries(pontos)) {
        if (!p) continue;
        placar[id] = (placar[id] ?? 0) + p;
      }
      return { ...e, placar, partidas: e.partidas + 1 };
    });
  },
  ajustarPonto(id: string, delta: number) {
    atualizar((e) => ({ ...e, placar: { ...e.placar, [id]: (e.placar[id] ?? 0) + delta } }));
  },
  zerarPlacar() {
    atualizar((e) => ({ ...e, placar: {}, partidas: 0 }));
  },
  salvarConfig(jogoId: string, config: ConfigJogo) {
    atualizar((e) => ({ ...e, configs: { ...e.configs, [jogoId]: config } }));
  },
  alternarSom() {
    atualizar((e) => ({ ...e, som: !e.som }));
  },
};
