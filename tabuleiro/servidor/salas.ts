import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { regrasMagnata } from "../magnata/regras";
import { regrasTrilha } from "../trilha/regras";
import { INFO_TABULEIROS, type JogadorSala, type RegrasTabuleiro, type SalaPublica, type TipoTabuleiro, type VistaSala } from "../tipos";

/**
 * Salas do tabuleiro online, em memória.
 * Funciona num servidor Node único (next start / next dev). Em hospedagem
 * serverless com várias instâncias, cada instância teria suas próprias salas.
 */

const MAX_SALAS = 200;
const EXPIRA_MS = 6 * 60 * 60 * 1000;
const MAX_LOG = 80;
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const CORES = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#ec4899", "#14b8a6", "#f97316", "#84cc16", "#06b6d4"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const REGRAS: Record<TipoTabuleiro, RegrasTabuleiro<any, any>> = {
  magnata: regrasMagnata,
  trilha: regrasTrilha,
};

type Enviar = (vista: VistaSala | { erro: string }) => void;

interface Sala {
  codigo: string;
  jogo: TipoTabuleiro;
  fase: SalaPublica["fase"];
  jogadores: JogadorSala[];
  /** token -> id do jogador */
  tokens: Map<string, string>;
  tokenHost: string;
  estado: unknown;
  opcoes: Record<string, number>;
  log: string[];
  versao: number;
  ultimaAtividade: number;
  ouvintes: Set<{ token: string; enviar: Enviar }>;
}

const global = globalThis as unknown as { __pipokinhaSalas?: Map<string, Sala> };
const salas: Map<string, Sala> = (global.__pipokinhaSalas ??= new Map());

function novoToken() {
  return randomBytes(18).toString("base64url");
}

function limparExpiradas() {
  const agora = Date.now();
  for (const [codigo, s] of salas) {
    if (agora - s.ultimaAtividade > EXPIRA_MS) {
      for (const o of s.ouvintes) o.enviar({ erro: "A sala expirou" });
      salas.delete(codigo);
    }
  }
}

function novoCodigo() {
  for (let tentativa = 0; tentativa < 50; tentativa++) {
    const c = Array.from({ length: 4 }, () => ALFABETO[randomInt(ALFABETO.length)]).join("");
    if (!salas.has(c)) return c;
  }
  throw new Error("Sem códigos livres");
}

function publica(s: Sala): SalaPublica {
  const regras = REGRAS[s.jogo];
  return {
    codigo: s.codigo,
    jogo: s.jogo,
    fase: s.fase,
    jogadores: s.jogadores,
    estado: s.estado === null ? null : regras.publico(s.estado),
    log: s.log.slice(-30),
    versao: s.versao,
  };
}

function vista(s: Sala, token: string): VistaSala {
  return { sala: publica(s), eu: s.tokens.get(token) ?? null, host: token === s.tokenHost };
}

function transmitir(s: Sala) {
  s.versao++;
  s.ultimaAtividade = Date.now();
  for (const o of s.ouvintes) o.enviar(vista(s, o.token));
}

function registrar(s: Sala, linhas: string[]) {
  s.log.push(...linhas);
  if (s.log.length > MAX_LOG) s.log.splice(0, s.log.length - MAX_LOG);
}

export function normalizarCodigo(c: string) {
  return c.trim().toUpperCase().slice(0, 4);
}

export function criarSala(jogo: TipoTabuleiro) {
  limparExpiradas();
  if (salas.size >= MAX_SALAS) return { erro: "Muitas salas abertas agora. Tenta de novo daqui a pouco." } as const;
  const codigo = novoCodigo();
  const sala: Sala = {
    codigo,
    jogo,
    fase: "lobby",
    jogadores: [],
    tokens: new Map(),
    tokenHost: novoToken(),
    estado: null,
    opcoes: { maxRodadas: 15 },
    log: [`Sala ${codigo} criada. Bora!`],
    versao: 0,
    ultimaAtividade: Date.now(),
    ouvintes: new Set(),
  };
  salas.set(codigo, sala);
  return { codigo, tokenHost: sala.tokenHost } as const;
}

export function entrar(codigo: string, nome: string, tokenAntigo?: string) {
  const s = salas.get(codigo);
  if (!s) return { erro: "Sala não encontrada. Confere o código." } as const;
  // reconexão: o celular já tinha um token dessa sala
  if (tokenAntigo && s.tokens.has(tokenAntigo)) return { token: tokenAntigo, jogadorId: s.tokens.get(tokenAntigo)! } as const;
  if (s.fase !== "lobby") return { erro: "O jogo já começou. Espera a próxima partida!" } as const;
  const limpo = nome.replace(/\s+/g, " ").trim().slice(0, 20);
  if (!limpo) return { erro: "Digita seu nome" } as const;
  if (s.jogadores.length >= INFO_TABULEIROS[s.jogo].max) return { erro: "A sala lotou" } as const;
  if (s.jogadores.some((j) => j.nome.toLowerCase() === limpo.toLowerCase())) return { erro: "Já tem alguém com esse nome na sala" } as const;
  const id = randomBytes(6).toString("hex");
  const usadas = new Set(s.jogadores.map((j) => j.cor));
  const cor = CORES.find((c) => !usadas.has(c)) ?? CORES[s.jogadores.length % CORES.length];
  s.jogadores.push({ id, nome: limpo, cor });
  const token = novoToken();
  s.tokens.set(token, id);
  registrar(s, [`👋 ${limpo} entrou na sala`]);
  transmitir(s);
  return { token, jogadorId: id } as const;
}

/** O próprio jogador sai (só no lobby; durante a partida ele continua no tabuleiro). */
export function sair(codigo: string, token: string) {
  const s = salas.get(codigo);
  if (!s) return { ok: true };
  const id = s.tokens.get(token);
  if (!id) return { ok: true };
  if (s.fase !== "lobby") return { erro: "Não dá pra sair no meio da partida" };
  const j = s.jogadores.find((x) => x.id === id);
  s.jogadores = s.jogadores.filter((x) => x.id !== id);
  s.tokens.delete(token);
  registrar(s, [`🚪 ${j?.nome ?? "Alguém"} saiu da sala`]);
  transmitir(s);
  return { ok: true };
}

export type ComandoHost =
  | { tipo: "iniciar" }
  | { tipo: "remover"; jogador: string }
  | { tipo: "opcoes"; maxRodadas: number }
  | { tipo: "novaPartida" };

export function comandoHost(codigo: string, token: string, cmd: ComandoHost) {
  const s = salas.get(codigo);
  if (!s) return { erro: "Sala não encontrada" };
  if (token !== s.tokenHost) return { erro: "Só a tela do tabuleiro pode fazer isso" };
  const regras = REGRAS[s.jogo];
  switch (cmd.tipo) {
    case "iniciar": {
      if (s.fase !== "lobby") return { erro: "O jogo já começou" };
      if (s.jogadores.length < regras.min) return { erro: `Precisa de pelo menos ${regras.min} jogadores` };
      const r = regras.iniciar(s.jogadores, s.opcoes);
      s.estado = r.estado;
      s.fase = "jogando";
      registrar(s, r.log);
      break;
    }
    case "remover": {
      if (s.fase !== "lobby") return { erro: "Só dá pra remover antes de começar" };
      const j = s.jogadores.find((x) => x.id === cmd.jogador);
      if (!j) return { erro: "Jogador não encontrado" };
      s.jogadores = s.jogadores.filter((x) => x.id !== cmd.jogador);
      for (const [t, id] of s.tokens) if (id === cmd.jogador) s.tokens.delete(t);
      registrar(s, [`🚪 ${j.nome} saiu da sala`]);
      break;
    }
    case "opcoes":
      if (s.fase !== "lobby") return { erro: "O jogo já começou" };
      s.opcoes = { ...s.opcoes, maxRodadas: Math.max(0, Math.min(60, Math.round(cmd.maxRodadas))) };
      break;
    case "novaPartida":
      if (s.fase === "lobby") return { erro: "Ainda nem começou" };
      s.fase = "lobby";
      s.estado = null;
      registrar(s, ["🔁 Nova partida! Quem estiver na sala joga de novo."]);
      break;
  }
  transmitir(s);
  return { ok: true };
}

export function agir(codigo: string, token: string, bruto: unknown) {
  const s = salas.get(codigo);
  if (!s) return { erro: "Sala não encontrada" };
  if (s.fase !== "jogando" || s.estado === null) return { erro: "O jogo não está rolando" };
  const host = token === s.tokenHost;
  const quem = host ? null : (s.tokens.get(token) ?? undefined);
  if (quem === undefined) return { erro: "Você não está nessa sala" };
  const regras = REGRAS[s.jogo];
  const acao = regras.validarAcao(bruto);
  if (!acao) return { erro: "Ação inválida" };
  const r = regras.aplicar(s.estado, quem, acao, s.jogadores);
  if ("erro" in r) return r;
  s.estado = r.estado;
  registrar(s, r.log);
  if (regras.terminou(r.estado)) s.fase = "fim";
  transmitir(s);
  return { ok: true };
}

/** Assina as mudanças da sala. Retorna a função pra cancelar, ou null se a sala não existe. */
export function assinar(codigo: string, token: string, enviar: Enviar) {
  const s = salas.get(codigo);
  if (!s) return null;
  const ouvinte = { token, enviar };
  s.ouvintes.add(ouvinte);
  enviar(vista(s, token));
  return () => {
    s.ouvintes.delete(ouvinte);
  };
}
