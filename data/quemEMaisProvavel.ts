import type { PorNivel } from "./tipos";
import { leve } from "./quemEMaisProvavel/leve";
import { medio } from "./quemEMaisProvavel/medio";
import { pesado } from "./quemEMaisProvavel/pesado";

/** Cada item completa a frase "Quem é mais provável de…". */
export const perguntas: PorNivel<string> = { leve, medio, pesado };
