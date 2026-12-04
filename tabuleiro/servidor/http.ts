import "server-only";

const LIMITE_CORPO = 4_000;

/** Lê o corpo JSON com limite de tamanho. */
export async function lerJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const texto = await req.text();
    if (texto.length > LIMITE_CORPO) return null;
    const dados: unknown = JSON.parse(texto);
    return dados && typeof dados === "object" && !Array.isArray(dados) ? (dados as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function resposta(dados: unknown, status = 200) {
  return Response.json(dados, { status, headers: { "Cache-Control": "no-store" } });
}

export const texto = (v: unknown, max = 200) => (typeof v === "string" ? v.slice(0, max) : "");
