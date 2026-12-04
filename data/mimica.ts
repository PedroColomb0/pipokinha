import type { PorNivel } from "./tipos";
import { leve } from "./mimica/leve";
import { medio } from "./mimica/medio";
import { pesado } from "./mimica/pesado";

export const palavras: PorNivel<string> = { leve, medio, pesado };
