import type { ComponentType } from "react";
import BatataQuente from "./batata-quente/BatataQuente";
import { catalogo } from "./catalogo";
import CidadeDorme from "./cidade-dorme/CidadeDorme";
import DuasVerdades from "./duas-verdades/DuasVerdades";
import EuNunca from "./eu-nunca/EuNunca";
import Impostor from "./impostor/Impostor";
import MaisProvavel from "./mais-provavel/MaisProvavel";
import Mimica from "./mimica/Mimica";
import PalavraProibida from "./palavra-proibida/PalavraProibida";
import QuemSouEu from "./quem-sou-eu/QuemSouEu";
import Quiz from "./quiz/Quiz";
import RoletaPipokinha from "./roleta/RoletaPipokinha";
import SemFiltro from "./sem-filtro/SemFiltro";
import Stop from "./stop/Stop";
import type { JogoDef } from "./tipos";
import VerdadeDesafio from "./verdade-desafio/VerdadeDesafio";
import VocePrefere from "./voce-prefere/VocePrefere";

/**
 * Registro de todos os jogos: metadados do catálogo + componente da partida.
 * Pra criar um jogo novo: adicione a info em catalogo.ts, o conteúdo em
 * data/<jogo>.ts, o componente em games/<jogo>/ e registre aqui.
 */
const componentes: Record<string, ComponentType> = {
  "sem-filtro": SemFiltro,
  "mais-provavel": MaisProvavel,
  "eu-nunca": EuNunca,
  "verdade-desafio": VerdadeDesafio,
  quiz: Quiz,
  impostor: Impostor,
  "cidade-dorme": CidadeDorme,
  mimica: Mimica,
  stop: Stop,
  "batata-quente": BatataQuente,
  "duas-verdades": DuasVerdades,
  "quem-sou-eu": QuemSouEu,
  "palavra-proibida": PalavraProibida,
  roleta: RoletaPipokinha,
  "voce-prefere": VocePrefere,
};

export const registry: JogoDef[] = catalogo.map((info) => {
  const Componente = componentes[info.id];
  if (!Componente) throw new Error(`Jogo sem componente: ${info.id}`);
  return { ...info, Componente };
});

export function buscarJogo(id: string) {
  return registry.find((j) => j.id === id);
}
