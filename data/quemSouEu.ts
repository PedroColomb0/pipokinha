import type { PersonagemQuemSouEu, PorNivel } from "./tipos";
import { leve } from "./quemSouEu/leve";
import { medio } from "./quemSouEu/medio";
import { pesado } from "./quemSouEu/pesado";

export const personagens: PorNivel<PersonagemQuemSouEu> = { leve, medio, pesado };
