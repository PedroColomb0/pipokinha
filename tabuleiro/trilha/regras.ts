import "server-only";
import { randomInt } from "node:crypto";
import { CATEGORIAS, perguntas } from "@/data/quiz";
import { desafios } from "@/data/verdadeOuDesafio";
import type { RegrasTabuleiro } from "../tipos";
import { embaralharSeguro } from "../util-servidor";
import { ATALHOS, CHEGADA, ESCORREGOES, tipoCasa } from "./casas";
import { TEMPO_PERGUNTA, type AcaoTrilha, type EstadoTrilha } from "./estado";

const DESAFIOS = [...desafios.leve, ...desafios.medio];

function sortearPergunta() {
  const cat = CATEGORIAS[randomInt(CATEGORIAS.length)];
  const lista = perguntas[cat.id];
  const p = lista[randomInt(lista.length)];
  const opcoes = embaralharSeguro([p.correta, ...p.erradas]);
  return { categoria: `${cat.emoji} ${cat.nome}`, texto: p.pergunta, opcoes, correta: opcoes.indexOf(p.correta) };
}

/** Move e aplica atalho/escorregão/pergunta/desafio. Retorna a fase seguinte. */
function cair(e: EstadoTrilha, id: string, nome: string, log: string[]): EstadoTrilha["fase"] | "proximo" | "denovo" {
  const pos = e.posicoes[id];
  if (pos >= CHEGADA) {
    e.posicoes[id] = CHEGADA;
    e.vencedor = id;
    log.push(`🏆 ${nome} chegou na casa ${CHEGADA} e VENCEU!`);
    return "fim";
  }
  const tipo = tipoCasa(pos);
  if (tipo === "atalho") {
    e.posicoes[id] = ATALHOS[pos];
    e.ultimoEvento = `🚀 ${nome} achou um atalho: ${pos} → ${ATALHOS[pos]}`;
    log.push(e.ultimoEvento);
    return "proximo";
  }
  if (tipo === "escorregao") {
    e.posicoes[id] = ESCORREGOES[pos];
    e.ultimoEvento = `🍌 ${nome} escorregou: ${pos} → ${ESCORREGOES[pos]}`;
    log.push(e.ultimoEvento);
    return "proximo";
  }
  if (tipo === "quiz") {
    e.pergunta = sortearPergunta();
    e.perguntaDesde = Date.now();
    e.ultimoEvento = `🧠 Pergunta pra ${nome}!`;
    return "pergunta";
  }
  if (tipo === "desafio") {
    e.desafio = DESAFIOS[randomInt(DESAFIOS.length)];
    e.ultimoEvento = `😈 Desafio pra ${nome}!`;
    log.push(`😈 Desafio pra ${nome}: ${e.desafio}`);
    return "desafio";
  }
  if (tipo === "sorte") {
    e.ultimoEvento = `🍀 ${nome} caiu na sorte e joga de novo!`;
    log.push(e.ultimoEvento);
    return "denovo";
  }
  return "proximo";
}

function passarVez(e: EstadoTrilha) {
  e.vez = (e.vez + 1) % e.ordem.length;
  e.fase = "rolar";
}

function andar(e: EstadoTrilha, id: string, casas: number) {
  e.posicoes[id] = Math.max(0, Math.min(CHEGADA, e.posicoes[id] + casas));
  e.movimento++;
}

export const regrasTrilha: RegrasTabuleiro<EstadoTrilha, AcaoTrilha> = {
  min: 2,
  max: 10,

  iniciar(jogadores) {
    const ordem = embaralharSeguro(jogadores.map((j) => j.id));
    const nomes = new Map(jogadores.map((j) => [j.id, j.nome]));
    return {
      estado: {
        ordem,
        vez: 0,
        posicoes: Object.fromEntries(ordem.map((id) => [id, 0])),
        fase: "rolar",
        dado: null,
        pergunta: null,
        ultimaResposta: null,
        desafio: null,
        ultimoEvento: null,
        vencedor: null,
        movimento: 0,
        perguntaDesde: null,
      },
      log: [`🎲 Começou a Trilha! Ordem: ${ordem.map((id) => nomes.get(id)).join(" → ")}`],
    };
  },

  validarAcao(b) {
    if (!b || typeof b !== "object") return null;
    const a = b as Record<string, unknown>;
    if (a.tipo === "rolar" || a.tipo === "tempoEsgotado" || a.tipo === "encerrar") return { tipo: a.tipo } as AcaoTrilha;
    if (a.tipo === "responder" && typeof a.opcao === "number" && Number.isInteger(a.opcao) && a.opcao >= 0 && a.opcao < 4)
      return { tipo: "responder", opcao: a.opcao };
    if (a.tipo === "julgar" && typeof a.cumpriu === "boolean") return { tipo: "julgar", cumpriu: a.cumpriu };
    return null;
  },

  aplicar(estado, quem, acao, jogadores) {
    const nomes = new Map(jogadores.map((j) => [j.id, j.nome]));
    if (estado.fase === "fim") return { erro: "O jogo já acabou" };
    const e = structuredClone(estado);
    const log: string[] = [];
    const daVez = e.ordem[e.vez];
    const nome = nomes.get(daVez) ?? "?";

    // aplica o efeito da casa onde caiu (o destino de atalho/escorregão não tem efeito)
    const resolver = () => {
      const r = cair(e, daVez, nome, log);
      if (r === "proximo") passarVez(e);
      else if (r === "denovo") e.fase = "rolar";
      else e.fase = r;
    };

    switch (acao.tipo) {
      case "encerrar": {
        if (quem !== null) return { erro: "Só a tela pode encerrar" };
        const lider = [...e.ordem].sort((a, b) => e.posicoes[b] - e.posicoes[a])[0];
        e.vencedor = lider;
        e.fase = "fim";
        log.push(`🏁 Jogo encerrado. ${nomes.get(lider)} estava na frente!`);
        return { estado: e, log };
      }
      case "rolar": {
        if (quem !== daVez) return { erro: "Não é a sua vez" };
        if (e.fase !== "rolar") return { erro: "Agora não dá pra rolar" };
        const d = randomInt(1, 7);
        e.dado = d;
        e.ultimaResposta = null;
        e.desafio = null;
        e.ultimoEvento = null;
        andar(e, daVez, d);
        log.push(`🎲 ${nome} tirou ${d} e foi pra casa ${e.posicoes[daVez]}`);
        resolver();
        return { estado: e, log };
      }
      case "responder":
      case "tempoEsgotado": {
        if (e.fase !== "pergunta" || !e.pergunta) return { erro: "Não tem pergunta agora" };
        if (acao.tipo === "responder" && quem !== daVez) return { erro: "Não é a sua pergunta" };
        if (acao.tipo === "tempoEsgotado") {
          const passou = e.perguntaDesde !== null && Date.now() - e.perguntaDesde >= (TEMPO_PERGUNTA - 1) * 1000;
          if (!passou) return { erro: "Ainda tem tempo" };
        }
        const escolhida = acao.tipo === "responder" ? acao.opcao : null;
        const correta = e.pergunta.correta ?? 0;
        const acertou = escolhida === correta;
        e.ultimaResposta = { escolhida, correta, acertou, jogador: daVez };
        andar(e, daVez, acertou ? 2 : -2);
        log.push(
          acertou
            ? `✅ ${nome} acertou e avançou 2 casas`
            : `❌ ${nome} ${escolhida === null ? "não respondeu a tempo" : "errou"} (era "${e.pergunta.opcoes[correta]}") e voltou 2 casas`,
        );
        e.pergunta = { ...e.pergunta };
        e.perguntaDesde = null;
        if (e.posicoes[daVez] >= CHEGADA) {
          e.vencedor = daVez;
          e.fase = "fim";
          log.push(`🏆 ${nome} chegou na casa ${CHEGADA} e VENCEU!`);
        } else passarVez(e);
        return { estado: e, log };
      }
      case "julgar": {
        if (e.fase !== "desafio") return { erro: "Não tem desafio agora" };
        if (quem === daVez) return { erro: "Quem julga é a galera, não você 😏" };
        andar(e, daVez, acao.cumpriu ? 3 : -2);
        log.push(acao.cumpriu ? `👏 ${nome} cumpriu o desafio e avançou 3` : `🐔 ${nome} arregou e voltou 2`);
        e.desafio = null;
        if (e.posicoes[daVez] >= CHEGADA) {
          e.vencedor = daVez;
          e.fase = "fim";
          log.push(`🏆 ${nome} chegou na casa ${CHEGADA} e VENCEU!`);
        } else passarVez(e);
        return { estado: e, log };
      }
    }
  },

  publico(e) {
    if (e.fase !== "pergunta" || !e.pergunta) return e;
    // não manda a resposta certa enquanto a pergunta está aberta
    const { correta: _correta, ...semResposta } = e.pergunta;
    void _correta;
    return { ...e, pergunta: semResposta };
  },

  terminou(e) {
    return e.fase === "fim";
  },
};
