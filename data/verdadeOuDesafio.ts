import type { PorNivel } from "./tipos";
import { leve as desafiosLeve } from "./verdadeOuDesafio/desafios/leve";
import { medio as desafiosMedio } from "./verdadeOuDesafio/desafios/medio";
import { pesado as desafiosPesado } from "./verdadeOuDesafio/desafios/pesado";
import { leve as verdadesLeve } from "./verdadeOuDesafio/verdades/leve";
import { medio as verdadesMedio } from "./verdadeOuDesafio/verdades/medio";
import { pesado as verdadesPesado } from "./verdadeOuDesafio/verdades/pesado";

/** Perguntas pra quem escolher verdade. */
export const verdades: PorNivel<string> = {
  leve: verdadesLeve,
  medio: verdadesMedio,
  pesado: verdadesPesado,
};

/** Ordens pra quem escolher desafio: curtas e feitas ali na roda. */
export const desafios: PorNivel<string> = {
  leve: desafiosLeve,
  medio: desafiosMedio,
  pesado: desafiosPesado,
};
