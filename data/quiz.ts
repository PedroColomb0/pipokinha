import type { CategoriaQuiz, PerguntaQuiz } from "./tipos";
import { perguntas as brasil } from "./quiz/brasil";
import { perguntas as ciencias } from "./quiz/ciencias";
import { perguntas as culturaPop } from "./quiz/cultura-pop";
import { perguntas as esportes } from "./quiz/esportes";
import { perguntas as geografia } from "./quiz/geografia";
import { perguntas as historia } from "./quiz/historia";
import { perguntas as medicina } from "./quiz/medicina";

export const CATEGORIAS: { id: CategoriaQuiz; nome: string; emoji: string; cor: string }[] = [
  { id: "medicina", nome: "Medicina", emoji: "🩺", cor: "#ef4444" },
  { id: "cultura-pop", nome: "Cultura Pop", emoji: "🎬", cor: "#a855f7" },
  { id: "historia", nome: "História", emoji: "📜", cor: "#f59e0b" },
  { id: "ciencias", nome: "Ciências", emoji: "🔬", cor: "#22c55e" },
  { id: "esportes", nome: "Esportes", emoji: "⚽", cor: "#3b82f6" },
  { id: "geografia", nome: "Geografia", emoji: "🌎", cor: "#14b8a6" },
  { id: "brasil", nome: "Brasil", emoji: "🇧🇷", cor: "#eab308" },
];

export const perguntas: Record<CategoriaQuiz, PerguntaQuiz[]> = {
  medicina,
  "cultura-pop": culturaPop,
  historia,
  ciencias,
  esportes,
  geografia,
  brasil,
};
