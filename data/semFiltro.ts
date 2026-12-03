import type { PorNivel } from "./tipos";
import { leve as frasesLeve } from "./semFiltro/frases/leve";
import { medio as frasesMedio } from "./semFiltro/frases/medio";
import { pesado as frasesPesado } from "./semFiltro/frases/pesado";
import { leve as respostasLeve } from "./semFiltro/respostas/leve";
import { medio as respostasMedio } from "./semFiltro/respostas/medio";
import { pesado as respostasPesado } from "./semFiltro/respostas/pesado";

/** Frases com exatamente uma lacuna ("____") para o juiz ler. */
export const frases: PorNivel<string> = {
  leve: frasesLeve,
  medio: frasesMedio,
  pesado: frasesPesado,
};

/** Cartas-resposta: expressões curtas que encaixam em qualquer lacuna. */
export const respostas: PorNivel<string> = {
  leve: respostasLeve,
  medio: respostasMedio,
  pesado: respostasPesado,
};
