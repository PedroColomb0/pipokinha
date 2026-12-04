export interface PerguntaTrilha {
  categoria: string;
  texto: string;
  opcoes: string[];
  /** índice certo: só existe no servidor, é removido antes de enviar */
  correta?: number;
}

export interface EstadoTrilha {
  ordem: string[];
  vez: number;
  posicoes: Record<string, number>;
  fase: "rolar" | "pergunta" | "desafio" | "fim";
  dado: number | null;
  pergunta: PerguntaTrilha | null;
  /** resultado da última pergunta, pra mostrar na tela */
  ultimaResposta: { escolhida: number | null; correta: number; acertou: boolean; jogador: string } | null;
  desafio: string | null;
  ultimoEvento: string | null;
  vencedor: string | null;
  movimento: number;
  /** horário (ms) em que a pergunta foi feita, pro tempo limite */
  perguntaDesde: number | null;
}

export type AcaoTrilha =
  | { tipo: "rolar" }
  | { tipo: "responder"; opcao: number }
  | { tipo: "tempoEsgotado" }
  | { tipo: "julgar"; cumpriu: boolean }
  | { tipo: "encerrar" };

export const TEMPO_PERGUNTA = 25;
