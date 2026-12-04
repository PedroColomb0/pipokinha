import { connection, type NextRequest } from "next/server";
import { assinar, normalizarCodigo } from "@/tabuleiro/servidor/salas";

/** Server-Sent Events: manda o estado da sala a cada mudança. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/salas/[codigo]/stream">) {
  await connection();
  const { codigo: bruto } = await ctx.params;
  const codigo = normalizarCodigo(bruto);
  const token = (req.nextUrl.searchParams.get("t") ?? "").slice(0, 64);
  const enc = new TextEncoder();
  let encerrar = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let fechado = false;
      const escrever = (txt: string) => {
        if (fechado) return;
        try {
          controller.enqueue(enc.encode(txt));
        } catch {
          fechado = true;
        }
      };
      const sair = assinar(codigo, token, (dados) => escrever(`data: ${JSON.stringify(dados)}\n\n`));
      if (!sair) {
        escrever(`data: ${JSON.stringify({ erro: "Sala não encontrada" })}\n\n`);
        controller.close();
        return;
      }
      const ping = setInterval(() => escrever(": ping\n\n"), 15_000);
      encerrar = () => {
        if (fechado) return;
        fechado = true;
        clearInterval(ping);
        sair();
        try {
          controller.close();
        } catch {
          // já fechado
        }
      };
      req.signal.addEventListener("abort", encerrar);
    },
    cancel() {
      encerrar();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
