/**
 * Tabuleiro original do "Magnata da Medicina": 32 casas em volta de um quadrado 9x9.
 * Casas 0, 8, 16 e 24 são os cantos.
 */

export type Casa =
  | { tipo: "inicio"; nome: string; emoji: string }
  | { tipo: "propriedade"; nome: string; emoji: string; preco: number; grupo: string }
  | { tipo: "carta"; nome: string; emoji: string }
  | { tipo: "imposto"; nome: string; emoji: string; valor: number }
  | { tipo: "plantao"; nome: string; emoji: string }
  | { tipo: "descanso"; nome: string; emoji: string }
  | { tipo: "vaParaPlantao"; nome: string; emoji: string };

export const GRUPOS: Record<string, { nome: string; cor: string }> = {
  marrom: { nome: "Moradia de estudante", cor: "#a16207" },
  celeste: { nome: "Vida no campus", cor: "#38bdf8" },
  rosa: { nome: "Rolê", cor: "#ec4899" },
  laranja: { nome: "Saúde de rua", cor: "#f97316" },
  vermelho: { nome: "Hospital", cor: "#ef4444" },
  amarelo: { nome: "Congresso", cor: "#eab308" },
  verde: { nome: "Clínica particular", cor: "#22c55e" },
  azul: { nome: "Vida de rico", cor: "#3b82f6" },
};

const p = (nome: string, emoji: string, preco: number, grupo: string): Casa => ({ tipo: "propriedade", nome, emoji, preco, grupo });
const carta: Casa = { tipo: "carta", nome: "Plantão Surpresa", emoji: "🃏" };

export const CASAS: Casa[] = [
  { tipo: "inicio", nome: "Início: recebe a bolsa", emoji: "🏁" },
  p("República do Calouro", "🏚️", 60, "marrom"),
  carta,
  p("Kitnet do Internato", "🛏️", 60, "marrom"),
  { tipo: "imposto", nome: "Mensalidade", emoji: "💸", valor: 100 },
  p("Xerox da Facul", "🖨️", 100, "celeste"),
  p("Lanchonete do HU", "🥪", 100, "celeste"),
  carta,
  { tipo: "plantao", nome: "Plantão 24h", emoji: "🚑" },
  p("Bar do Calouro", "🍻", 140, "rosa"),
  p("Sede da Atlética", "🏆", 140, "rosa"),
  p("Academia 24h", "🏋️", 160, "rosa"),
  carta,
  p("Pronto-Socorro", "🚨", 180, "laranja"),
  p("Farmácia da Esquina", "💊", 180, "laranja"),
  p("Lab de Anatomia", "💀", 200, "laranja"),
  { tipo: "descanso", nome: "Conforto Médico", emoji: "😴" },
  p("Clínica Popular", "🩺", 220, "vermelho"),
  carta,
  p("Hospital Universitário", "🏥", 220, "vermelho"),
  p("Centro Cirúrgico", "🔪", 240, "vermelho"),
  { tipo: "imposto", nome: "Anuidade do Conselho", emoji: "📜", valor: 150 },
  p("Congresso na Praia", "🏖️", 260, "amarelo"),
  p("Resort do Congresso", "🌴", 260, "amarelo"),
  { tipo: "vaParaPlantao", nome: "Vá pro Plantão!", emoji: "👮" },
  p("Consultório Particular", "🪑", 300, "verde"),
  p("Clínica de Estética", "💉", 300, "verde"),
  carta,
  p("Hospital Particular", "🏨", 320, "verde"),
  { tipo: "imposto", nome: "Taxa da Prova de Residência", emoji: "📝", valor: 100 },
  p("Cobertura do Cirurgião", "🌆", 350, "azul"),
  p("Mansão do Chefe", "🏰", 400, "azul"),
];

export const POS_PLANTAO = 8;
export const BOLSA = 200;
export const DINHEIRO_INICIAL = 1500;
export const MAX_NIVEL = 3;

/** Aluguel em fração do preço, por nível de melhoria */
const FRACAO_ALUGUEL = [0.1, 0.35, 0.7, 1.1];

export function aluguel(casa: Extract<Casa, { tipo: "propriedade" }>, nivel: number, grupoCompleto: boolean) {
  const base = Math.round(casa.preco * FRACAO_ALUGUEL[nivel]);
  return nivel === 0 && grupoCompleto ? base * 2 : base;
}

export function custoMelhoria(casa: Extract<Casa, { tipo: "propriedade" }>) {
  return Math.round(casa.preco / 2);
}

/** Linha/coluna (0..8) de cada casa no grid 9x9 */
export function posicaoNoGrid(i: number): { linha: number; coluna: number } {
  if (i <= 8) return { linha: 8, coluna: 8 - i };
  if (i <= 16) return { linha: 8 - (i - 8), coluna: 0 };
  if (i <= 24) return { linha: 0, coluna: i - 16 };
  return { linha: i - 24, coluna: 8 };
}

export interface CartaSurpresa {
  texto: string;
  efeito:
    | { tipo: "dinheiro"; valor: number }
    | { tipo: "deCadaUm"; valor: number }
    | { tipo: "irPara"; casa: number }
    | { tipo: "andar"; casas: number }
    | { tipo: "plantao" };
}

export const CARTAS: CartaSurpresa[] = [
  { texto: "Seu artigo foi aceito no congresso! Ganhe R$150 de prêmio.", efeito: { tipo: "dinheiro", valor: 150 } },
  { texto: "Você esqueceu o estetoscópio no ônibus. Compre outro: pague R$80.", efeito: { tipo: "dinheiro", valor: -80 } },
  { texto: "Monitoria de anatomia pagou a bolsa atrasada. Receba R$100.", efeito: { tipo: "dinheiro", valor: 100 } },
  { texto: "Multa da biblioteca: aquele livro sumiu há 3 semestres. Pague R$50.", efeito: { tipo: "dinheiro", valor: -50 } },
  { texto: "É seu aniversário! Cada jogador te dá R$30 (de má vontade).", efeito: { tipo: "deCadaUm", valor: 30 } },
  { texto: "Você pagou a rodada no bar. Dê R$20 pra cada jogador.", efeito: { tipo: "deCadaUm", valor: -20 } },
  { texto: "Plantão extra no fim de semana. Receba R$200 e um trauma.", efeito: { tipo: "dinheiro", valor: 200 } },
  { texto: "O jaleco rasgou na catraca. Pague R$60.", efeito: { tipo: "dinheiro", valor: -60 } },
  { texto: "Carona do residente! Vá direto pro Início.", efeito: { tipo: "irPara", casa: 0 } },
  { texto: "O preceptor te viu no bar em dia de prova. Vá pro Plantão!", efeito: { tipo: "plantao" } },
  { texto: "Pegou o atalho pelo estacionamento: ande 3 casas.", efeito: { tipo: "andar", casas: 3 } },
  { texto: "Esqueceu a carteirinha e voltou pra buscar: volte 3 casas.", efeito: { tipo: "andar", casas: -3 } },
  { texto: "Convite pro Congresso na Praia! Vá até lá.", efeito: { tipo: "irPara", casa: 22 } },
  { texto: "Rodízio de pizza da liga: vá pro Bar do Calouro.", efeito: { tipo: "irPara", casa: 9 } },
  { texto: "Ganhou a rifa da atlética! Receba R$120.", efeito: { tipo: "dinheiro", valor: 120 } },
  { texto: "Livro de farmacologia novo (e você nem vai abrir). Pague R$90.", efeito: { tipo: "dinheiro", valor: -90 } },
  { texto: "Achou R$50 no bolso do jaleco do semestre passado.", efeito: { tipo: "dinheiro", valor: 50 } },
  { texto: "Delivery às 3h da manhã antes da prova. Pague R$40.", efeito: { tipo: "dinheiro", valor: -40 } },
  { texto: "Venceu o campeonato de truco do internato: cada um te paga R$20.", efeito: { tipo: "deCadaUm", valor: 20 } },
  { texto: "Visita surpresa ao Hospital Universitário. Vá até lá.", efeito: { tipo: "irPara", casa: 19 } },
];
