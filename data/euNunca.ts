import type { PorNivel } from "./tipos";
import { leve } from "./euNunca/leve";
import { medio } from "./euNunca/medio";
import { pesado } from "./euNunca/pesado";

/** Cada frase completa "Eu nunca…" (sem o "Eu nunca" no começo). */
export const frases: PorNivel<string> = { leve, medio, pesado };
