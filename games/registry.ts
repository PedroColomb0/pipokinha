import type { ComponentType } from "react";
import { catalogo } from "./catalogo";
import type { JogoDef } from "./tipos";
import EmBreve from "./comum/EmBreve";

/**
 * Registro de todos os jogos: metadados do catálogo + componente da partida.
 * Pra criar um jogo novo: adicione a info em catalogo.ts, o conteúdo em
 * data/<jogo>.ts e o componente aqui.
 */
const componentes: Record<string, ComponentType> = {};

export const registry: JogoDef[] = catalogo.map((info) => ({
  ...info,
  Componente: componentes[info.id] ?? EmBreve,
}));

export function buscarJogo(id: string) {
  return registry.find((j) => j.id === id);
}
