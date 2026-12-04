import { connection } from "next/server";

/** Healthcheck do container. */
export async function GET() {
  await connection();
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
