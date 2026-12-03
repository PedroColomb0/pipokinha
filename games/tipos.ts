import type { ComponentType } from "react";
import type { Nivel } from "@/data/tipos";

export type ValorExtra = number | boolean | string[];

export interface ConfigJogo {
  participantes: string[];
  rodadas: number;
  tempo: number;
  nivel: Nivel;
  modoTimes: boolean;
  numTimes: number;
  /** ids dos jogadores de cada time (só quando modoTimes) */
  times: string[][];
  extras: Record<string, ValorExtra>;
}

export type EspecExtra =
  | { tipo: "toggle"; chave: string; rotulo: string; descricao?: string; padrao: boolean }
  | {
      tipo: "numero";
      chave: string;
      rotulo: string;
      descricao?: string;
      padrao: number;
      min: number;
      max: number;
      passo?: number;
      sufixo?: string;
    }
  | {
      tipo: "multi";
      chave: string;
      rotulo: string;
      descricao?: string;
      opcoes: string[];
      padrao: string[];
      minimo: number;
      permitirNovo?: boolean;
    };

export interface EspecConfig {
  rodadas?: { padrao: number; min: number; max: number; rotulo?: string; descricao?: string };
  tempo?: { padrao: number; opcoes: number[]; rotulo?: string };
  nivel?: boolean;
  times?: "opcional" | "obrigatorio";
  extras?: EspecExtra[];
}

export interface JogoInfo {
  id: string;
  nome: string;
  emoji: string;
  descricao: string;
  regras: string[];
  minJogadores: number;
  maxJogadores: number;
  configs: EspecConfig;
  /** cor de destaque do card */
  cor: string;
}

export interface JogoDef extends JogoInfo {
  Componente: ComponentType;
}

export interface ResultadoJogo {
  /** pontos ganhos (ou perdidos) por jogador nessa partida */
  pontos: Record<string, number>;
  manchete?: string;
  detalhes?: string[];
}
