/** Trilha de 40 casas (mais a largada, casa 0). */

export const CHEGADA = 40;

export type TipoCasaTrilha = "normal" | "quiz" | "desafio" | "atalho" | "escorregao" | "sorte" | "largada" | "chegada";

/** casa -> destino */
export const ATALHOS: Record<number, number> = { 3: 11, 10: 19, 21: 29, 27: 35 };
export const ESCORREGOES: Record<number, number> = { 16: 6, 24: 14, 33: 23, 38: 30 };
const QUIZ = [2, 5, 8, 12, 15, 18, 22, 26, 30, 34, 37];
const DESAFIO = [4, 9, 14, 20, 25, 31, 36];
const SORTE = [7, 13, 28, 39];

export function tipoCasa(i: number): TipoCasaTrilha {
  if (i === 0) return "largada";
  if (i >= CHEGADA) return "chegada";
  if (ATALHOS[i] !== undefined) return "atalho";
  if (ESCORREGOES[i] !== undefined) return "escorregao";
  if (QUIZ.includes(i)) return "quiz";
  if (DESAFIO.includes(i)) return "desafio";
  if (SORTE.includes(i)) return "sorte";
  return "normal";
}

export const ESTILO_CASA: Record<TipoCasaTrilha, { emoji: string; cor: string; nome: string }> = {
  largada: { emoji: "🏁", cor: "#64748b", nome: "Largada" },
  chegada: { emoji: "🏆", cor: "#ffc23d", nome: "Chegada" },
  normal: { emoji: "", cor: "#2a2219", nome: "Casa" },
  quiz: { emoji: "🧠", cor: "#3b82f6", nome: "Pergunta" },
  desafio: { emoji: "😈", cor: "#ef4444", nome: "Desafio" },
  atalho: { emoji: "🚀", cor: "#22c55e", nome: "Atalho" },
  escorregao: { emoji: "🍌", cor: "#a855f7", nome: "Escorregão" },
  sorte: { emoji: "🍀", cor: "#14b8a6", nome: "Joga de novo" },
};

/** Posição no grid serpente de 8 colunas x 5 linhas (casas 1..40), de baixo pra cima. */
export function posicaoTrilha(i: number): { linha: number; coluna: number } {
  const k = Math.max(1, Math.min(CHEGADA, i)) - 1;
  const linhaDeBaixo = Math.floor(k / 8);
  const col = k % 8;
  return { linha: 4 - linhaDeBaixo, coluna: linhaDeBaixo % 2 === 0 ? col : 7 - col };
}
