import "server-only";
import { randomInt } from "node:crypto";
import type { JogadorSala, RegrasTabuleiro, Resultado } from "../tipos";
import { embaralharSeguro } from "../util-servidor";
import {
  aluguel,
  BOLSA,
  CARTAS,
  CASAS,
  custoMelhoria,
  DINHEIRO_INICIAL,
  MAX_NIVEL,
  POS_PLANTAO,
  type Casa,
} from "./casas";
import type { AcaoMagnata, EstadoMagnata, JogadorMagnata } from "./estado";

type Prop = Extract<Casa, { tipo: "propriedade" }>;

const brl = (v: number) => `R$${v}`;

function clonar(e: EstadoMagnata): EstadoMagnata {
  return structuredClone(e);
}

function grupoCompleto(e: EstadoMagnata, grupo: string, dono: string) {
  return CASAS.every((c, i) => c.tipo !== "propriedade" || c.grupo !== grupo || e.donos[i]?.dono === dono);
}

function ativos(e: EstadoMagnata) {
  return e.ordem.filter((id) => !e.jogadores[id].falido);
}

function patrimonio(e: EstadoMagnata, id: string) {
  let total = e.jogadores[id].dinheiro;
  for (const [i, d] of Object.entries(e.donos)) {
    if (d.dono !== id) continue;
    const c = CASAS[+i] as Prop;
    total += c.preco + d.nivel * custoMelhoria(c);
  }
  return total;
}

/** Se o jogador ficou negativo, vende propriedades pro banco pela metade. Se não der, falência. */
function cobrar(e: EstadoMagnata, id: string, valor: number, nomes: Map<string, string>, log: string[], credor?: string) {
  const j = e.jogadores[id];
  j.dinheiro -= valor;
  if (credor) e.jogadores[credor].dinheiro += valor;
  if (j.dinheiro >= 0) return;
  const minhas = Object.entries(e.donos)
    .filter(([, d]) => d.dono === id)
    .map(([i, d]) => ({ i: +i, d, c: CASAS[+i] as Prop }))
    .sort((a, b) => a.c.preco - b.c.preco);
  for (const m of minhas) {
    if (j.dinheiro >= 0) break;
    const venda = Math.round(m.c.preco / 2 + (m.d.nivel * custoMelhoria(m.c)) / 2);
    j.dinheiro += venda;
    delete e.donos[m.i];
    log.push(`💸 ${nomes.get(id)} vendeu ${m.c.nome} pro banco por ${brl(venda)} pra pagar as contas`);
  }
  if (j.dinheiro < 0) {
    if (credor) e.jogadores[credor].dinheiro += j.dinheiro; // credor só recebe o que dava
    j.dinheiro = 0;
    j.falido = true;
    log.push(`☠️ ${nomes.get(id)} FALIU!`);
  }
}

function moverPara(e: EstadoMagnata, id: string, destino: number, passandoPeloInicio: boolean, nomes: Map<string, string>, log: string[]) {
  const j = e.jogadores[id];
  if (passandoPeloInicio && destino < j.posicao) {
    j.dinheiro += BOLSA;
    log.push(`🏁 ${nomes.get(id)} passou pelo Início e recebeu ${brl(BOLSA)}`);
  }
  j.posicao = destino;
  e.movimento++;
}

function mandarProPlantao(e: EstadoMagnata, id: string, nomes: Map<string, string>, log: string[]) {
  const j = e.jogadores[id];
  j.posicao = POS_PLANTAO;
  j.preso = 1;
  j.duplas = 0;
  e.movimento++;
  log.push(`🚑 ${nomes.get(id)} foi pro Plantão 24h!`);
}

/** Resolve a casa onde o jogador caiu. Retorna a próxima fase. */
function resolverCasa(e: EstadoMagnata, id: string, nomes: Map<string, string>, log: string[], profundidade = 0): EstadoMagnata["fase"] {
  const j = e.jogadores[id];
  const casa = CASAS[j.posicao];
  switch (casa.tipo) {
    case "propriedade": {
      const d = e.donos[j.posicao];
      if (!d) return j.dinheiro >= casa.preco ? "comprar" : "fimVez";
      if (d.dono === id) return "fimVez";
      if (e.jogadores[d.dono].falido) return "fimVez";
      const valor = aluguel(casa, d.nivel, grupoCompleto(e, casa.grupo, d.dono));
      log.push(`🏠 ${nomes.get(id)} pagou ${brl(valor)} de aluguel pra ${nomes.get(d.dono)} (${casa.nome})`);
      cobrar(e, id, valor, nomes, log, d.dono);
      return "fimVez";
    }
    case "imposto":
      log.push(`${casa.emoji} ${nomes.get(id)} pagou ${casa.nome}: ${brl(casa.valor)}`);
      cobrar(e, id, casa.valor, nomes, log);
      return "fimVez";
    case "vaParaPlantao":
      mandarProPlantao(e, id, nomes, log);
      return "fimVez";
    case "carta": {
      const c = CARTAS[randomInt(CARTAS.length)];
      e.ultimaCarta = c.texto;
      log.push(`🃏 ${nomes.get(id)}: ${c.texto}`);
      const ef = c.efeito;
      if (ef.tipo === "dinheiro") {
        if (ef.valor >= 0) j.dinheiro += ef.valor;
        else cobrar(e, id, -ef.valor, nomes, log);
      } else if (ef.tipo === "deCadaUm") {
        for (const outro of ativos(e)) {
          if (outro === id) continue;
          if (ef.valor > 0) cobrar(e, outro, ef.valor, nomes, log, id);
          else cobrar(e, id, -ef.valor, nomes, log, outro);
        }
      } else if (ef.tipo === "plantao") {
        mandarProPlantao(e, id, nomes, log);
      } else if (profundidade < 2) {
        const destino = ef.tipo === "irPara" ? ef.casa : (j.posicao + ef.casas + CASAS.length) % CASAS.length;
        moverPara(e, id, destino, ef.tipo === "irPara" || ef.casas > 0, nomes, log);
        return resolverCasa(e, id, nomes, log, profundidade + 1);
      }
      return "fimVez";
    }
    default:
      return "fimVez";
  }
}

function proximaVez(e: EstadoMagnata, nomes: Map<string, string>, log: string[]) {
  const vivos = ativos(e);
  if (vivos.length <= 1) return encerrar(e, nomes, log);
  let idx = e.vez;
  do {
    idx = (idx + 1) % e.ordem.length;
    if (idx === 0) e.rodada++;
  } while (e.jogadores[e.ordem[idx]].falido);
  e.vez = idx;
  e.dados = null;
  e.ultimaCarta = null;
  if (e.maxRodadas > 0 && e.rodada > e.maxRodadas) return encerrar(e, nomes, log);
  const id = e.ordem[idx];
  e.jogadores[id].duplas = 0;
  e.fase = e.jogadores[id].preso > 0 ? "preso" : "rolar";
}

function encerrar(e: EstadoMagnata, nomes: Map<string, string>, log: string[]) {
  const ranking = e.ordem
    .filter((id) => !e.jogadores[id].falido)
    .map((id) => ({ id, total: patrimonio(e, id) }))
    .sort((a, b) => b.total - a.total);
  e.vencedor = ranking[0]?.id ?? null;
  e.ranking = e.ordem.map((id) => ({ id, total: e.jogadores[id].falido ? 0 : patrimonio(e, id) })).sort((a, b) => b.total - a.total);
  e.fase = "fim";
  if (e.vencedor) log.push(`👑 ${nomes.get(e.vencedor)} é o Magnata da Medicina com ${brl(ranking[0].total)}!`);
}

export const regrasMagnata: RegrasTabuleiro<EstadoMagnata, AcaoMagnata> = {
  min: 2,
  max: 8,

  iniciar(jogadores, opcoes) {
    const ordem = embaralharSeguro(jogadores.map((j) => j.id));
    const js: Record<string, JogadorMagnata> = {};
    for (const id of ordem) js[id] = { posicao: 0, dinheiro: DINHEIRO_INICIAL, preso: 0, falido: false, duplas: 0 };
    const nomes = new Map(jogadores.map((j) => [j.id, j.nome]));
    return {
      estado: {
        ordem,
        vez: 0,
        jogadores: js,
        donos: {},
        fase: "rolar",
        dados: null,
        ultimaCarta: null,
        rodada: 1,
        maxRodadas: Math.max(0, Math.min(60, Math.round(opcoes.maxRodadas ?? 15))),
        vencedor: null,
        ranking: [],
        movimento: 0,
      },
      log: [`🎲 Começou! Ordem: ${ordem.map((id) => nomes.get(id)).join(" → ")}`],
    };
  },

  validarAcao(b) {
    if (!b || typeof b !== "object") return null;
    const a = b as Record<string, unknown>;
    switch (a.tipo) {
      case "rolar":
      case "comprar":
      case "recusar":
      case "terminar":
      case "pagarFianca":
      case "esperar":
      case "encerrar":
        return { tipo: a.tipo } as AcaoMagnata;
      case "melhorar":
        return typeof a.casa === "number" && Number.isInteger(a.casa) && a.casa >= 0 && a.casa < CASAS.length
          ? { tipo: "melhorar", casa: a.casa }
          : null;
      default:
        return null;
    }
  },

  aplicar(estado, quem, acao, jogadores: JogadorSala[]): Resultado<EstadoMagnata> {
    const nomes = new Map(jogadores.map((j) => [j.id, j.nome]));
    const log: string[] = [];
    if (estado.fase === "fim") return { erro: "O jogo já acabou" };

    if (acao.tipo === "encerrar") {
      if (quem !== null) return { erro: "Só a tela do tabuleiro pode encerrar" };
      const e = clonar(estado);
      encerrar(e, nomes, log);
      return { estado: e, log };
    }

    const daVez = estado.ordem[estado.vez];
    if (quem !== daVez) return { erro: "Não é a sua vez" };
    const e = clonar(estado);
    const j = e.jogadores[daVez];

    switch (acao.tipo) {
      case "rolar": {
        if (e.fase !== "rolar") return { erro: "Agora não dá pra rolar" };
        const d1 = randomInt(1, 7);
        const d2 = randomInt(1, 7);
        e.dados = [d1, d2];
        e.ultimaCarta = null;
        const dupla = d1 === d2;
        log.push(`🎲 ${nomes.get(daVez)} tirou ${d1} + ${d2}${dupla ? " (dupla!)" : ""}`);
        if (dupla) j.duplas++;
        if (j.duplas >= 3) {
          log.push("Três duplas seguidas é suspeito…");
          mandarProPlantao(e, daVez, nomes, log);
          e.fase = "fimVez";
          return { estado: e, log };
        }
        moverPara(e, daVez, (j.posicao + d1 + d2) % CASAS.length, true, nomes, log);
        e.fase = resolverCasa(e, daVez, nomes, log);
        if (j.falido) proximaVez(e, nomes, log);
        return { estado: e, log };
      }
      case "comprar": {
        if (e.fase !== "comprar") return { erro: "Nada pra comprar agora" };
        const c = CASAS[j.posicao] as Prop;
        if (j.dinheiro < c.preco) return { erro: "Dinheiro insuficiente" };
        j.dinheiro -= c.preco;
        e.donos[j.posicao] = { dono: daVez, nivel: 0 };
        log.push(`🔑 ${nomes.get(daVez)} comprou ${c.nome} por ${brl(c.preco)}`);
        e.fase = "fimVez";
        return { estado: e, log };
      }
      case "recusar":
        if (e.fase !== "comprar") return { erro: "Nada pra recusar" };
        e.fase = "fimVez";
        return { estado: e, log };
      case "melhorar": {
        if (e.fase !== "fimVez" && e.fase !== "rolar") return { erro: "Melhore antes de rolar ou no fim da vez" };
        const d = e.donos[acao.casa];
        const c = CASAS[acao.casa];
        if (!d || d.dono !== daVez || c.tipo !== "propriedade") return { erro: "Essa propriedade não é sua" };
        if (!grupoCompleto(e, c.grupo, daVez)) return { erro: "Precisa ter o grupo inteiro da mesma cor" };
        if (d.nivel >= MAX_NIVEL) return { erro: "Já está no nível máximo" };
        const custo = custoMelhoria(c);
        if (j.dinheiro < custo) return { erro: "Dinheiro insuficiente" };
        j.dinheiro -= custo;
        d.nivel++;
        log.push(`🏗️ ${nomes.get(daVez)} reformou ${c.nome} (nível ${d.nivel}) por ${brl(custo)}`);
        return { estado: e, log };
      }
      case "terminar": {
        if (e.fase !== "fimVez") return { erro: "Ainda não dá pra terminar a vez" };
        const repete = e.dados && e.dados[0] === e.dados[1] && j.preso === 0 && !j.falido;
        if (repete) {
          e.fase = "rolar";
          log.push(`🔁 ${nomes.get(daVez)} tirou dupla e joga de novo`);
        } else proximaVez(e, nomes, log);
        return { estado: e, log };
      }
      case "pagarFianca": {
        if (e.fase !== "preso") return { erro: "Você não está de plantão" };
        if (j.dinheiro < 50) return { erro: "Dinheiro insuficiente" };
        j.dinheiro -= 50;
        j.preso = 0;
        e.fase = "rolar";
        log.push(`💰 ${nomes.get(daVez)} pagou R$50 pra largar o plantão`);
        return { estado: e, log };
      }
      case "esperar": {
        if (e.fase !== "preso") return { erro: "Você não está de plantão" };
        j.preso = 0;
        log.push(`😮‍💨 ${nomes.get(daVez)} cumpriu o plantão e perdeu a vez`);
        proximaVez(e, nomes, log);
        return { estado: e, log };
      }
    }
  },

  publico(e) {
    return e;
  },

  terminou(e) {
    return e.fase === "fim";
  },
};
