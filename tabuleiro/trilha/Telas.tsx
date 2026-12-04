"use client";

import { useEffect, useState } from "react";
import { Botao } from "@/components/ui";
import { som } from "@/lib/som";
import { cn } from "@/lib/util";
import { Dados, Peao } from "../cliente/partes";
import type { JogadorSala, SalaPublica } from "../tipos";
import { ATALHOS, CHEGADA, ESCORREGOES, ESTILO_CASA, posicaoTrilha, tipoCasa } from "./casas";
import { TEMPO_PERGUNTA, type EstadoTrilha } from "./estado";

type Agir = (a: Record<string, unknown>, silencioso?: boolean) => unknown;
const LETRAS = ["A", "B", "C", "D"];

/** Contagem regressiva local de cada pergunta (a chave muda a cada pergunta nova). */
function useContagem(chave: string | null, total: number) {
  const [estado, setEstado] = useState<{ chave: string | null; restante: number }>({ chave, restante: total });
  useEffect(() => {
    if (!chave) return;
    const inicio = Date.now();
    const id = window.setInterval(() => {
      setEstado({ chave, restante: Math.max(0, total - Math.floor((Date.now() - inicio) / 1000)) });
    }, 250);
    return () => window.clearInterval(id);
  }, [chave, total]);
  return estado.chave === chave ? estado.restante : total;
}

const chavePergunta = (e: EstadoTrilha) => (e.fase === "pergunta" && e.pergunta ? `p${e.movimento}` : null);

function BarraTempo({ restante }: { restante: number }) {
  return (
    <div className="flex items-center gap-2" role="timer" aria-label={`${restante} segundos`}>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-painel-2">
        <div
          className={cn("h-full rounded-full transition-[width] duration-300", restante <= 5 ? "bg-nao" : "bg-pipoca")}
          style={{ width: `${(restante / TEMPO_PERGUNTA) * 100}%` }}
        />
      </div>
      <span className={cn("w-8 text-right font-display font-bold tabular-nums", restante <= 5 && "text-nao")}>{restante}</span>
    </div>
  );
}

function Opcoes({ e, onEscolher }: { e: EstadoTrilha; onEscolher?: (i: number) => void }) {
  const p = e.pergunta!;
  const r = e.fase === "pergunta" ? null : e.ultimaResposta;
  return (
    <div className="grid gap-2">
      {p.opcoes.map((op, i) => {
        const certa = r && i === r.correta;
        const errada = r && i === r.escolhida && !r.acertou;
        return (
          <button
            key={i}
            type="button"
            disabled={!onEscolher}
            onClick={() => onEscolher?.(i)}
            className={cn(
              "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition",
              onEscolher ? "border-borda bg-painel active:scale-[0.98] hover:border-pipoca" : "border-borda bg-painel",
              certa && "border-sim bg-sim/20",
              errada && "border-nao bg-nao/20",
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-painel-2 font-display">{LETRAS[i]}</span>
            <span className="flex-1">{op}</span>
            {certa && <span>✅</span>}
            {errada && <span>❌</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Tabuleiro serpente pra TV/PC */
export function TabuleiroTrilha({ sala }: { sala: SalaPublica<EstadoTrilha> }) {
  const e = sala.estado!;
  const porId = new Map(sala.jogadores.map((j) => [j.id, j]));
  const daVez = e.ordem[e.vez];
  const naLargada = e.ordem.filter((id) => e.posicoes[id] === 0);
  const casas = Array.from({ length: CHEGADA }, (_, k) => k + 1);

  return (
    <div className="w-full">
      <div className="grid grid-cols-8 grid-rows-5 gap-1.5 rounded-2xl bg-borda/60 p-1.5">
        {casas.map((i) => {
          const { linha, coluna } = posicaoTrilha(i);
          const tipo = tipoCasa(i);
          const estilo = ESTILO_CASA[tipo];
          const aqui = e.ordem.filter((id) => e.posicoes[id] === i);
          const destino = ATALHOS[i] ?? ESCORREGOES[i];
          return (
            <div
              key={i}
              className="relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-lg text-center"
              style={{ gridRow: linha + 1, gridColumn: coluna + 1, background: tipo === "normal" ? "#2a2219" : estilo.cor + "40", boxShadow: `inset 0 0 0 2px ${estilo.cor}` }}
            >
              <span className="absolute left-1 top-0.5 text-[clamp(0.55rem,1.3vmin,0.95rem)] font-bold text-apagado">{i}</span>
              <span className="text-[clamp(1rem,3vmin,2.4rem)] leading-none">{estilo.emoji}</span>
              {destino !== undefined && <span className="text-[clamp(0.5rem,1.2vmin,0.85rem)] font-semibold">→ {destino}</span>}
              {aqui.length > 0 && (
                <div className="absolute inset-x-0 bottom-0.5 flex flex-wrap justify-center gap-0.5">
                  {aqui.map((id) => (
                    <Peao key={id} jogador={porId.get(id)!} tamanho={Math.max(14, 26 - aqui.length * 3)} destaque={id === daVez && e.fase !== "fim"} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex min-h-8 flex-wrap items-center gap-1.5 text-sm text-apagado">
        <span>🏁 Largada:</span>
        {naLargada.map((id) => (
          <Peao key={id} jogador={porId.get(id)!} tamanho={22} destaque={id === daVez && e.fase !== "fim"} />
        ))}
        <span className="ml-auto flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {(["quiz", "desafio", "atalho", "escorregao", "sorte"] as const).map((t) => (
            <span key={t}>
              {ESTILO_CASA[t].emoji} {ESTILO_CASA[t].nome}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

/** Painel lateral da tela: vez, dado, pergunta (com tempo), desafio */
export function PainelTrilha({ sala, agir }: { sala: SalaPublica<EstadoTrilha>; agir: Agir }) {
  const e = sala.estado!;
  const porId = new Map(sala.jogadores.map((j) => [j.id, j]));
  const daVez = porId.get(e.ordem[e.vez]);
  const chave = chavePergunta(e);
  const restante = useContagem(chave, TEMPO_PERGUNTA);
  const esgotou = chave !== null && restante === 0;

  // a tela avisa o servidor quando o tempo acaba (e repete até ele aceitar)
  useEffect(() => {
    if (!esgotou) return;
    agir({ tipo: "tempoEsgotado" }, true);
    const id = window.setInterval(() => agir({ tipo: "tempoEsgotado" }, true), 2000);
    return () => window.clearInterval(id);
  }, [esgotou, agir]);

  useEffect(() => {
    if (chave && restante > 0 && restante <= 3) som.tique();
  }, [chave, restante]);

  return (
    <div className="space-y-4">
      {e.fase !== "fim" && daVez && (
        <p className="text-center text-xl">
          Vez de <b style={{ color: daVez.cor }}>{daVez.nome}</b>
        </p>
      )}
      <Dados valores={e.dado ? [e.dado] : null} chave={e.movimento} tamanho="text-[clamp(3rem,8vmin,6rem)]" />
      {e.ultimoEvento && e.fase !== "pergunta" && e.fase !== "desafio" && (
        <p className="animate-surgir rounded-xl bg-painel-2 px-3 py-2 text-center">{e.ultimoEvento}</p>
      )}
      {e.pergunta && (e.fase === "pergunta" || e.ultimaResposta) && (
        <div className="animate-surgir space-y-3 rounded-2xl border border-sky-400/50 bg-sky-500/10 p-4">
          <p className="text-sm font-semibold text-sky-300">{e.pergunta.categoria}</p>
          <p className="font-display text-[clamp(1.1rem,2.6vmin,1.8rem)] font-bold leading-snug">{e.pergunta.texto}</p>
          {e.fase === "pergunta" && <BarraTempo restante={restante} />}
          <Opcoes e={e} />
          {e.ultimaResposta && e.fase !== "pergunta" && (
            <p className={cn("text-center font-display text-xl font-bold", e.ultimaResposta.acertou ? "text-sim" : "text-nao")}>
              {porId.get(e.ultimaResposta.jogador)?.nome} {e.ultimaResposta.acertou ? "acertou! +2 casas" : "errou… −2 casas"}
            </p>
          )}
        </div>
      )}
      {e.fase === "desafio" && e.desafio && (
        <div className="animate-surgir rounded-2xl border border-nao/60 bg-nao/10 p-4 text-center">
          <p className="text-4xl">😈</p>
          <p className="mt-2 font-display text-[clamp(1.1rem,2.6vmin,1.8rem)] font-bold leading-snug">{e.desafio}</p>
          <p className="mt-2 text-sm text-apagado">A galera julga pelo celular: cumpriu (+3) ou arregou (−2)?</p>
        </div>
      )}
    </div>
  );
}

export function PlacarTrilha({ sala }: { sala: SalaPublica<EstadoTrilha> }) {
  const e = sala.estado!;
  const daVez = e.ordem[e.vez];
  const ordenado = [...e.ordem].sort((a, b) => e.posicoes[b] - e.posicoes[a]);
  return (
    <ul className="space-y-1.5 text-left">
      {ordenado.map((id) => {
        const j = sala.jogadores.find((x) => x.id === id)!;
        return (
          <li key={id} className={cn("flex items-center gap-2 rounded-xl border bg-painel px-3 py-2", id === daVez && e.fase !== "fim" ? "border-pipoca" : "border-borda")}>
            <Peao jogador={j} tamanho={24} />
            <span className="flex-1 truncate font-semibold">{j.nome}</span>
            <span className="font-display font-bold">
              {e.posicoes[id]}/{CHEGADA}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Controle no celular */
export function ControleTrilha({ sala, eu, agir }: { sala: SalaPublica<EstadoTrilha>; eu: string; agir: Agir }) {
  const e = sala.estado!;
  const porId = new Map<string, JogadorSala>(sala.jogadores.map((j) => [j.id, j]));
  const daVezId = e.ordem[e.vez];
  const daVez = porId.get(daVezId);
  const minhaVez = daVezId === eu && e.fase !== "fim";
  const chave = chavePergunta(e);
  const restante = useContagem(chave, TEMPO_PERGUNTA);
  const [julguei, setJulguei] = useState<string | null>(null);
  const chaveDesafio = e.fase === "desafio" ? `d${e.movimento}` : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-borda bg-painel p-4">
        <div>
          <p className="text-sm text-apagado">Você está na casa</p>
          <p className="font-display text-5xl font-bold text-pipoca">
            {e.posicoes[eu]}
            <span className="text-2xl text-apagado">/{CHEGADA}</span>
          </p>
        </div>
        <Dados valores={e.dado ? [e.dado] : null} chave={e.movimento} tamanho="text-6xl" />
      </div>

      {e.ultimoEvento && e.fase === "rolar" && <p className="rounded-xl bg-painel-2 px-3 py-2 text-center">{e.ultimoEvento}</p>}
      {e.ultimaResposta && e.fase === "rolar" && (
        <p className={cn("rounded-xl px-3 py-2 text-center font-semibold", e.ultimaResposta.acertou ? "bg-sim/15 text-sim" : "bg-nao/15 text-nao")}>
          {porId.get(e.ultimaResposta.jogador)?.nome} {e.ultimaResposta.acertou ? "acertou ✅" : "errou ❌"}
          {!e.ultimaResposta.acertou && e.pergunta && <> · era “{e.pergunta.opcoes[e.ultimaResposta.correta]}”</>}
        </p>
      )}

      {e.fase === "rolar" &&
        (minhaVez ? (
          <Botao tamanho="xl" largo className="min-h-28 text-3xl" onClick={() => agir({ tipo: "rolar" })}>
            🎲 Rolar dado
          </Botao>
        ) : (
          <p className="rounded-2xl bg-painel-2 p-4 text-center text-lg">
            ⏳ Vez de <b style={{ color: daVez?.cor }}>{daVez?.nome}</b>
          </p>
        ))}

      {e.fase === "pergunta" && e.pergunta && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-sky-300">{e.pergunta.categoria}</p>
          <p className="font-display text-xl font-bold leading-snug">{e.pergunta.texto}</p>
          <BarraTempo restante={restante} />
          {minhaVez ? (
            <Opcoes e={e} onEscolher={(i) => agir({ tipo: "responder", opcao: i })} />
          ) : (
            <p className="text-center text-apagado">
              <b style={{ color: daVez?.cor }}>{daVez?.nome}</b> está respondendo… sem soprar, hein! 🤫
            </p>
          )}
        </div>
      )}

      {e.fase === "desafio" && e.desafio && (
        <div className="space-y-3 rounded-2xl border border-nao/60 bg-nao/10 p-4 text-center">
          <p className="text-4xl">😈</p>
          <p className="font-display text-xl font-bold leading-snug">{e.desafio}</p>
          {minhaVez ? (
            <p className="text-apagado">Cumpre aí! A galera vai julgar pelo celular.</p>
          ) : julguei === chaveDesafio ? (
            <p className="text-apagado">Voto enviado. Esperando…</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Botao
                variante="sucesso"
                tamanho="xl"
                onClick={() => {
                  setJulguei(chaveDesafio);
                  agir({ tipo: "julgar", cumpriu: true });
                }}
              >
                Cumpriu 👏
              </Botao>
              <Botao
                variante="perigo"
                tamanho="xl"
                onClick={() => {
                  setJulguei(chaveDesafio);
                  agir({ tipo: "julgar", cumpriu: false });
                }}
              >
                Arregou 🐔
              </Botao>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function VencedorTrilha({ sala }: { sala: SalaPublica<EstadoTrilha> }) {
  const e = sala.estado!;
  const v = sala.jogadores.find((j) => j.id === e.vencedor);
  return (
    <div className="space-y-4 text-center">
      <p className="text-7xl">🏆</p>
      {v && (
        <p className="font-display text-4xl font-bold" style={{ color: v.cor }}>
          {v.nome} venceu!
        </p>
      )}
      <PlacarTrilha sala={sala} />
    </div>
  );
}
