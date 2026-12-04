import { criarSala } from "@/tabuleiro/servidor/salas";
import { lerJson, resposta } from "@/tabuleiro/servidor/http";

/** Cria uma sala de tabuleiro. Quem cria vira a "tela" (host). */
export async function POST(req: Request) {
  const corpo = await lerJson(req);
  const jogo = corpo?.jogo;
  if (jogo !== "magnata" && jogo !== "trilha") return resposta({ erro: "Jogo inválido" }, 400);
  const r = criarSala(jogo);
  if ("erro" in r) return resposta(r, 503);
  return resposta(r);
}
