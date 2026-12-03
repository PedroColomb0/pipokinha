"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, Botao, Pagina, TituloPagina } from "@/components/ui";
import { acoes, useEstado, useHidratado, useJogadores } from "@/lib/store";

const medalhas = ["🥇", "🥈", "🥉"];

export function TelaPlacar() {
  const jogadores = useJogadores();
  const placar = useEstado((e) => e.placar);
  const partidas = useEstado((e) => e.partidas);
  const hidratado = useHidratado();
  const [confirmando, setConfirmando] = useState(false);

  const ranking = jogadores
    .map((j) => ({ jogador: j, pontos: placar[j.id] ?? 0 }))
    .sort((a, b) => b.pontos - a.pontos);
  const maximo = Math.max(1, ...ranking.map((r) => Math.abs(r.pontos)));

  return (
    <Pagina>
      <TituloPagina
        emoji="🏆"
        titulo="Placar geral"
        subtitulo={
          hidratado
            ? `${partidas} ${partidas === 1 ? "partida jogada" : "partidas jogadas"} · os pontos somam entre todos os jogos`
            : "Os pontos somam entre todos os jogos"
        }
      />

      {!hidratado ? null : jogadores.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borda p-8 text-center">
          <p className="text-5xl" aria-hidden>
            🏆
          </p>
          <p className="mt-3 font-display text-xl font-semibold">Placar vazio</p>
          <p className="mt-1 text-apagado">
            Cadastra os{" "}
            <Link href="/jogadores" className="text-pipoca underline">
              jogadores
            </Link>{" "}
            e bora jogar.
          </p>
        </div>
      ) : (
        <>
          <ol className="space-y-2">
            {ranking.map(({ jogador, pontos }, i) => {
              const empatadoComAnterior = i > 0 && ranking[i - 1].pontos === pontos;
              const posicao = empatadoComAnterior
                ? ranking.findIndex((r) => r.pontos === pontos)
                : i;
              return (
                <li
                  key={jogador.id}
                  className="relative flex min-h-16 animate-surgir items-center gap-3 overflow-hidden rounded-2xl border border-borda bg-painel px-3 py-2"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 origin-left animate-crescer opacity-15"
                    style={{
                      width: `${(Math.max(0, pontos) / maximo) * 100}%`,
                      background: jogador.cor,
                    }}
                  />
                  <span className="relative w-8 text-center font-display text-xl font-bold text-apagado">
                    {pontos > 0 && posicao < 3 ? medalhas[posicao] : `${posicao + 1}º`}
                  </span>
                  <Avatar jogador={jogador} tamanho={40} className="relative" />
                  <span className="relative min-w-0 flex-1 truncate text-lg font-semibold">
                    {jogador.nome}
                  </span>
                  <span className="relative flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => acoes.ajustarPonto(jogador.id, -1)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-apagado hover:bg-painel-2"
                      aria-label={`Tirar 1 ponto de ${jogador.nome}`}
                    >
                      −
                    </button>
                    <span className="min-w-10 text-center font-display text-2xl font-bold tabular-nums text-pipoca">
                      {pontos}
                    </span>
                    <button
                      type="button"
                      onClick={() => acoes.ajustarPonto(jogador.id, 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-apagado hover:bg-painel-2"
                      aria-label={`Dar 1 ponto pra ${jogador.nome}`}
                    >
                      +
                    </button>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
            {confirmando ? (
              <>
                <Botao variante="perigo" largo onClick={() => { acoes.zerarPlacar(); setConfirmando(false); }}>
                  Sim, zerar tudo
                </Botao>
                <Botao variante="secundario" largo onClick={() => setConfirmando(false)}>
                  Cancelar
                </Botao>
              </>
            ) : (
              <Botao variante="secundario" largo onClick={() => setConfirmando(true)}>
                🧹 Zerar placar
              </Botao>
            )}
          </div>
        </>
      )}
    </Pagina>
  );
}
