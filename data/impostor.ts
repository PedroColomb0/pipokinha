import type { ItemImpostor, PorNivel } from "./tipos";
import { leve } from "./impostor/leve";
import { medio } from "./impostor/medio";
import { pesado } from "./impostor/pesado";

export const itens: PorNivel<ItemImpostor> = { leve, medio, pesado };
