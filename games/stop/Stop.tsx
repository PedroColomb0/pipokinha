"use client";

import { useState } from "react";
import { lerExtra, useJogo } from "@/components/jogo/contexto";
import { Sorteio } from "@/components/jogo/Roleta";
import { Timer } from "@/components/jogo/Timer";
import { Avatar, Botao } from "@/components/ui";
import { categoriasStop, letrasStop } from "@/data/stop";
import { som } from "@/lib/som";
import { cn } from "@/lib/util";
import { CabecalhoRodada } from "../comum/partes";

type Fase = { tipo: "sorteio" } | { tipo: "escrevendo"; letra: string } | { tipo: "pontuando"; letra: string };

interface Contagem {
  unicas: number;
  repetidas: number;
}

function Passo({ valor, onChange, rotulo, cor }: { valor: number; onChange: (v: number) => void; rotulo: string; cor: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-xs font-semibold text-apagado">{rotulo}</span>
      <div className="mt-1 flex items-center gap-1">
        <button type="button" onClick={() => onChange(Math.max(0, valor - 1))} className="h-10 w-10 rounded-lg bg-painel-2 text-xl font-bold" aria-label={`Menos ${rotulo}`}>
          −
        </button>
        <span className={cn("w-8 text-center font-display text-2xl font-bold tabular-nums", cor)}>{valor}</span>
        <button type="button" onClick={() => onChange(valor + 1)} className="h-10 w-10 rounded-lg bg-painel-2 text-xl font-bold" aria-label={`Mais ${rotulo}`}>
          +
        </button>
      </div>
    </div>
  );
}

export default function Stop() {
  const { jogadores, config, finalizar } = useJogo();
  const categorias = lerExtra<string[]>(config, "categorias", categoriasStop.slice(0, 8));
  const [rodada, setRodada] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "sorteio" });
  const [usadas, setUsadas] = useState<string[]>([]);
  const [contagens, setContagens] = useState<Record<string, Contagem>>({});
  const [totais, setTotais] = useState<Record<string, number>>({});
  const ultima = rodada + 1 >= config.rodadas;

  const letrasDisponiveis = letrasStop.filter((l) => !usadas.includes(l));
  const letras = letrasDisponiveis.length ? letrasDisponiveis : letrasStop;

  const cabecalho = <CabecalhoRodada atual={rodada + 1} total={config.rodadas} />;

  if (fase.tipo === "sorteio") {
    return (
      <div>
        {cabecalho}
        <h2 className="mb-4 text-center font-display text-2xl font-bold">Peguem papel e caneta! ✍️</h2>
        <Sorteio
          key={rodada}
          itens={letras}
          textoBotao="Sortear letra 🔤"
          render={(l, parado) => (
            <span className={cn("font-display text-[7rem] font-bold leading-none", parado ? "animate-pular text-pipoca" : "text-texto")}>{l}</span>
          )}
          onResultado={(i) => {
            const letra = letras[i];
            setUsadas((u) => [...u, letra]);
            window.setTimeout(() => setFase({ tipo: "escrevendo", letra }), 900);
          }}
        />
        <div className="mt-6 rounded-2xl bg-painel p-4">
          <p className="text-sm font-semibold text-apagado">Categorias ({categorias.length})</p>
          <p className="mt-1">{categorias.join(" · ")}</p>
        </div>
      </div>
    );
  }

  if (fase.tipo === "escrevendo") {
    return (
      <div>
        {cabecalho}
        <div className="flex items-center gap-4">
          <span className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-pipoca to-laranja font-display text-7xl font-bold text-fundo">
            {fase.letra}
          </span>
          <Timer key={"stop" + rodada} segundos={config.tempo} tamanho="md" onFim={() => setFase({ tipo: "pontuando", letra: fase.letra })} />
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-2">
          {categorias.map((c) => (
            <li key={c} className="rounded-xl border border-borda bg-painel px-3 py-2.5 font-semibold">
              {c}
            </li>
          ))}
        </ul>
        <Botao
          variante="perigo"
          tamanho="xl"
          largo
          className="mt-6 text-3xl"
          onClick={() => {
            som.buzina();
            setFase({ tipo: "pontuando", letra: fase.letra });
          }}
        >
          ✋ STOP!
        </Botao>
      </div>
    );
  }

  return (
    <div>
      {cabecalho}
      <h2 className="font-display text-2xl font-bold">Contagem da letra {fase.letra}</h2>
      <p className="mt-1 text-apagado">Leiam as respostas categoria por categoria. Cada um marca: única = 10, repetida = 5, vazia/errada = 0.</p>
      <ul className="mt-4 space-y-2">
        {jogadores.map((j) => {
          const c = contagens[j.id] ?? { unicas: 0, repetidas: 0 };
          const set = (parcial: Partial<Contagem>) => setContagens((x) => ({ ...x, [j.id]: { ...c, ...parcial } }));
          const pts = c.unicas * 10 + c.repetidas * 5;
          return (
            <li key={j.id} className="rounded-2xl border border-borda bg-painel p-3">
              <div className="flex items-center gap-2">
                <Avatar jogador={j} tamanho={28} />
                <span className="flex-1 truncate font-semibold">{j.nome}</span>
                <span className="font-display text-xl font-bold text-pipoca">{pts} pts</span>
              </div>
              <div className="mt-2 flex justify-around">
                <Passo rotulo="Únicas (10)" valor={c.unicas} cor="text-sim" onChange={(v) => set({ unicas: Math.min(v, categorias.length - c.repetidas) })} />
                <Passo rotulo="Repetidas (5)" valor={c.repetidas} cor="text-pipoca" onChange={(v) => set({ repetidas: Math.min(v, categorias.length - c.unicas) })} />
              </div>
            </li>
          );
        })}
      </ul>
      <Botao
        tamanho="xl"
        largo
        className="sticky bottom-3 mt-5"
        onClick={() => {
          const novos = { ...totais };
          for (const j of jogadores) {
            const c = contagens[j.id] ?? { unicas: 0, repetidas: 0 };
            novos[j.id] = (novos[j.id] ?? 0) + c.unicas * 10 + c.repetidas * 5;
          }
          setTotais(novos);
          setContagens({});
          if (ultima) {
            // placar geral: 1º +3, 2º +2, 3º +1 (empate divide a posição)
            const valores = [...new Set(jogadores.map((j) => novos[j.id] ?? 0))].sort((a, b) => b - a);
            const pontos: Record<string, number> = {};
            for (const j of jogadores) {
              const pos = valores.indexOf(novos[j.id] ?? 0);
              if (pos < 3 && (novos[j.id] ?? 0) > 0) pontos[j.id] = 3 - pos;
            }
            finalizar({
              pontos,
              detalhes: [
                "Total no Stop: " +
                  [...jogadores]
                    .sort((a, b) => (novos[b.id] ?? 0) - (novos[a.id] ?? 0))
                    .map((j) => `${j.nome} ${novos[j.id] ?? 0}`)
                    .join(" · "),
                "No placar geral: 1º +3, 2º +2, 3º +1",
              ],
            });
            return;
          }
          setRodada((r) => r + 1);
          setFase({ tipo: "sorteio" });
        }}
      >
        {ultima ? "Fechar a conta 🏁" : "Próxima letra ➡️"}
      </Botao>
    </div>
  );
}
