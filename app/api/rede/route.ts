import { networkInterfaces } from "node:os";
import { connection } from "next/server";

/**
 * IPs da rede local, pra montar o link/QR que os celulares abrem quando a tela roda em localhost.
 * Só responde pra quem acessa por localhost: atrás de um domínio (VPS) não expõe IP interno.
 */
export async function GET(req: Request) {
  await connection();
  const host = (req.headers.get("host") ?? "").replace(/:\d+$/, "");
  const ips: string[] = [];
  if (host === "localhost" || host === "127.0.0.1") {
    for (const lista of Object.values(networkInterfaces())) {
      for (const i of lista ?? []) {
        if (i.family === "IPv4" && !i.internal) ips.push(i.address);
      }
    }
  }
  return Response.json({ ips }, { headers: { "Cache-Control": "no-store" } });
}
