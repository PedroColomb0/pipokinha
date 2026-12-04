"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Botao } from "@/components/ui";
import { INFO_TABULEIROS, type TipoTabuleiro } from "../tipos";
import { salvarCredencial } from "./useSala";

export function InicioTabuleiro() {
  const router = useRouter();
  const [criando, setCriando] = useState<TipoTabuleiro | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [codigo, setCodigo] = useState("");

  async function criar(jogo: TipoTabuleiro) {
    setCriando(jogo);
    setErro(null);
    try {
      const r = await fetch("/api/salas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jogo }) });
      const dados = (await r.json()) as { codigo?: string; tokenHost?: string; erro?: string };
      if (!dados.codigo || !dados.tokenHost) throw new Error(dados.erro ?? "Não deu pra criar a sala");
      salvarCredencial(dados.codigo, { token: dados.tokenHost, host: true });
      router.push(`/tabuleiro/${dados.codigo}/tela`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu pra criar a sala");
      setCriando(null);
    }
  }

  const limpo = codigo.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-1 font-display text-xl font-bold">📺 Vou abrir o tabuleiro</h2>
        <p className="mb-3 text-sm text-apagado">Abra no PC ou na TV. O tabuleiro aparece aqui e a galera entra pelo celular com o código.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(INFO_TABULEIROS) as TipoTabuleiro[]).map((id) => {
            const info = INFO_TABULEIROS[id];
            return (
              <button
                key={id}
                type="button"
                disabled={criando !== null}
                onClick={() => criar(id)}
                className="group flex flex-col items-start rounded-3xl border border-borda bg-painel p-5 text-left transition hover:border-pipoca active:scale-[0.98] disabled:opacity-60"
              >
                <span className="text-5xl transition group-hover:scale-110">{info.emoji}</span>
                <span className="mt-3 font-display text-2xl font-bold">{info.nome}</span>
                <span className="mt-1 text-sm text-apagado">{info.descricao}</span>
                <span className="mt-3 rounded-full bg-painel-2 px-3 py-1 text-xs font-semibold">
                  {info.min} a {info.max} jogadores
                </span>
                <span className="mt-4 font-display font-semibold text-pipoca">{criando === id ? "Criando sala…" : "Criar sala →"}</span>
              </button>
            );
          })}
        </div>
        {erro && (
          <p role="alert" className="mt-3 font-semibold text-nao">
            {erro}
          </p>
        )}
      </section>

      <section className="rounded-3xl border border-borda bg-painel p-5">
        <h2 className="mb-1 font-display text-xl font-bold">📱 Vou jogar pelo celular</h2>
        <p className="mb-3 text-sm text-apagado">Digite o código de 4 letras que aparece na tela.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (limpo.length === 4) router.push(`/tabuleiro/${limpo}`);
          }}
          className="flex gap-2"
        >
          <input
            value={limpo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="ABCD"
            aria-label="Código da sala"
            autoCapitalize="characters"
            autoComplete="off"
            inputMode="text"
            className="w-full min-w-0 rounded-2xl border border-borda bg-fundo px-4 py-3 text-center font-display text-3xl font-bold uppercase tracking-[0.3em] outline-none focus:border-pipoca"
          />
          <Botao type="submit" tamanho="lg" disabled={limpo.length !== 4}>
            Entrar
          </Botao>
        </form>
      </section>
    </div>
  );
}
