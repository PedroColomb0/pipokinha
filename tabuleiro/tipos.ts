/** Tipos compartilhados entre servidor (API) e telas do tabuleiro online. */

export type TipoTabuleiro = "magnata" | "trilha";

export interface JogadorSala {
  id: string;
  nome: string;
  cor: string;
}

export interface SalaPublica<E = unknown> {
  codigo: string;
  jogo: TipoTabuleiro;
  fase: "lobby" | "jogando" | "fim";
  jogadores: JogadorSala[];
  estado: E | null;
  log: string[];
  versao: number;
}

/** O que cada conexão recebe pelo stream */
export interface VistaSala<E = unknown> {
  sala: SalaPublica<E>;
  eu: string | null;
  host: boolean;
}

export type Resultado<E> = { estado: E; log: string[] } | { erro: string };

/** Contrato de cada jogo de tabuleiro (lógica pura, roda no servidor) */
export interface RegrasTabuleiro<E, A> {
  min: number;
  max: number;
  iniciar(jogadores: JogadorSala[], opcoes: Record<string, number>): { estado: E; log: string[] };
  /** quem = id do jogador, ou null quando a ação vem da tela (host) */
  aplicar(estado: E, quem: string | null, acao: A, jogadores: JogadorSala[]): Resultado<E>;
  validarAcao(bruto: unknown): A | null;
  /** remove segredos antes de mandar pros clientes */
  publico(estado: E): E;
  terminou(estado: E): boolean;
}

export const INFO_TABULEIROS: Record<
  TipoTabuleiro,
  { nome: string; emoji: string; descricao: string; min: number; max: number }
> = {
  magnata: {
    nome: "Magnata da Medicina",
    emoji: "🏥",
    descricao: "Compre a república, o bar do calouro e o hospital particular. Cobre aluguel dos amigos e não vá à falência.",
    min: 2,
    max: 8,
  },
  trilha: {
    nome: "Trilha da Pipokinha",
    emoji: "🎲",
    descricao: "Corrida no tabuleiro com perguntas do quiz, desafios, atalhos e escorregões. Chega primeiro na casa 40!",
    min: 2,
    max: 10,
  },
};
