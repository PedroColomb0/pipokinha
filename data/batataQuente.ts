import type { PorNivel } from "./tipos";
import { leve } from "./batataQuente/leve";
import { medio } from "./batataQuente/medio";
import { pesado } from "./batataQuente/pesado";

export const temas: PorNivel<string> = { leve, medio, pesado };
