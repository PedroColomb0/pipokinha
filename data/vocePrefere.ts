import type { PorNivel } from "./tipos";
import { leve } from "./vocePrefere/leve";
import { medio } from "./vocePrefere/medio";
import { pesado } from "./vocePrefere/pesado";

/** Cada opção completa "Você prefere…". */
export const dilemas: PorNivel<[string, string]> = { leve, medio, pesado };
