export interface JogadorMagnata {
  posicao: number;
  dinheiro: number;
  /** vezes que ainda precisa ficar no plantão */
  preso: number;
  falido: boolean;
  duplas: number;
}

export interface EstadoMagnata {
  ordem: string[];
  vez: number;
  jogadores: Record<string, JogadorMagnata>;
  /** casa -> dono e nível de reforma (0 a 3) */
  donos: Record<number, { dono: string; nivel: number }>;
  fase: "rolar" | "comprar" | "fimVez" | "preso" | "fim";
  dados: [number, number] | null;
  ultimaCarta: string | null;
  rodada: number;
  /** 0 = sem limite */
  maxRodadas: number;
  vencedor: string | null;
  ranking: { id: string; total: number }[];
  /** aumenta a cada movimento, pra tela animar */
  movimento: number;
}

export type AcaoMagnata =
  | { tipo: "rolar" }
  | { tipo: "comprar" }
  | { tipo: "recusar" }
  | { tipo: "melhorar"; casa: number }
  | { tipo: "terminar" }
  | { tipo: "pagarFianca" }
  | { tipo: "esperar" }
  | { tipo: "encerrar" };
