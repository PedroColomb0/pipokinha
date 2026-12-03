import type { ComponentType } from "react";
import { catalogo } from "./catalogo";
import type { JogoDef } from "./tipos";
import EmBreve from "./comum/EmBreve";
import BatataQuente from "./batata-quente/BatataQuente";
import EuNunca from "./eu-nunca/EuNunca";
import Impostor from "./impostor/Impostor";
import MaisProvavel from "./mais-provavel/MaisProvavel";
import SemFiltro from "./sem-filtro/SemFiltro";

/**
 * Registro de todos os jogos: metadados do catálogo + componente da partida.
 * Pra criar um jogo novo: adicione a info em catalogo.ts, o conteúdo em
 * data/<jogo>.ts e o componente aqui.
 */
const componentes: Record<string, ComponentType> = {
  "sem-filtro": SemFiltro,
  "mais-provavel": MaisProvavel,
  "eu-nunca": EuNunca,
  impostor: Impostor,
  "batata-quente": BatataQuente,
};

export const registry: JogoDef[] = catalogo.map((info) => ({
  ...info,
  Componente: componentes[info.id] ?? EmBreve,
}));

export function buscarJogo(id: string) {
  return registry.find((j) => j.id === id);
}
