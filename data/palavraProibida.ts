import type { PorNivel, CartaProibida } from "./tipos";
import { leve } from "./palavraProibida/leve";
import { medio } from "./palavraProibida/medio";
import { pesado } from "./palavraProibida/pesado";

export const cartas: PorNivel<CartaProibida> = { leve, medio, pesado };
