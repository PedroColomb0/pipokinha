export type Nivel = "leve" | "medio" | "pesado";

/** Conteúdo separado por nível. Ao escolher um nível, o app usa ele e os mais leves. */
export type PorNivel<T> = Record<Nivel, T[]>;

export const NIVEIS: { id: Nivel; nome: string; emoji: string; descricao: string }[] = [
  { id: "leve", nome: "Leve", emoji: "😇", descricao: "Dá pra jogar com a família" },
  { id: "medio", nome: "Médio", emoji: "😏", descricao: "Só entre os amigos" },
  { id: "pesado", nome: "Pesado +18", emoji: "😈", descricao: "Sem filtro nenhum" },
];

export function doNivel<T>(dados: PorNivel<T>, nivel: Nivel): T[] {
  if (nivel === "leve") return [...dados.leve];
  if (nivel === "medio") return [...dados.leve, ...dados.medio];
  return [...dados.leve, ...dados.medio, ...dados.pesado];
}

export type CategoriaQuiz =
  | "medicina"
  | "cultura-pop"
  | "historia"
  | "ciencias"
  | "esportes"
  | "geografia"
  | "brasil";

export interface PerguntaQuiz {
  pergunta: string;
  correta: string;
  erradas: [string, string, string];
}

export interface ItemImpostor {
  palavra: string;
  categoria: string;
}

export interface CartaProibida {
  palavra: string;
  proibidas: [string, string, string, string];
}

export interface ItemRoleta {
  texto: string;
  tipo: "castigo" | "premio";
  /** pontos que o jogador ganha (ou perde, se negativo) ao cair nesse item */
  pontos?: number;
}

export interface PersonagemQuemSouEu {
  nome: string;
  tipo: string;
}
