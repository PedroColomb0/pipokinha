import { agir, comandoHost, entrar, normalizarCodigo, sair, type ComandoHost } from "@/tabuleiro/servidor/salas";
import { lerJson, resposta, texto } from "@/tabuleiro/servidor/http";

/**
 * Um endpoint só pra tudo que muda a sala:
 * - { tipo: "entrar", nome, token? }
 * - { tipo: "host", token, comando }
 * - { tipo: "acao", token, acao }
 * - { tipo: "sair", token }
 */
export async function POST(req: Request, ctx: RouteContext<"/api/salas/[codigo]">) {
  const { codigo: bruto } = await ctx.params;
  const codigo = normalizarCodigo(bruto);
  const corpo = await lerJson(req);
  if (!corpo) return resposta({ erro: "Pedido inválido" }, 400);

  if (corpo.tipo === "entrar") {
    const r = entrar(codigo, texto(corpo.nome, 40), texto(corpo.token, 64) || undefined);
    return resposta(r, "erro" in r ? 400 : 200);
  }

  const token = texto(corpo.token, 64);
  if (!token) return resposta({ erro: "Sem token" }, 401);

  if (corpo.tipo === "host") {
    const c = corpo.comando as Record<string, unknown> | undefined;
    let cmd: ComandoHost | null = null;
    if (c?.tipo === "iniciar" || c?.tipo === "novaPartida") cmd = { tipo: c.tipo };
    else if (c?.tipo === "remover" && typeof c.jogador === "string") cmd = { tipo: "remover", jogador: c.jogador.slice(0, 32) };
    else if (c?.tipo === "opcoes" && typeof c.maxRodadas === "number" && Number.isFinite(c.maxRodadas))
      cmd = { tipo: "opcoes", maxRodadas: c.maxRodadas };
    if (!cmd) return resposta({ erro: "Comando inválido" }, 400);
    const r = comandoHost(codigo, token, cmd);
    return resposta(r, "erro" in r ? 400 : 200);
  }

  if (corpo.tipo === "sair") {
    const r = sair(codigo, token);
    return resposta(r, "erro" in r ? 400 : 200);
  }

  if (corpo.tipo === "acao") {
    const r = agir(codigo, token, corpo.acao);
    return resposta(r, "erro" in r ? 400 : 200);
  }

  return resposta({ erro: "Tipo de pedido desconhecido" }, 400);
}
