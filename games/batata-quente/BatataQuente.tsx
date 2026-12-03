"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { lerExtra, useJogo } from "@/components/jogo/contexto";
import { Avatar, Botao } from "@/components/ui";
import { temas } from "@/data/batataQuente";
import { doNivel } from "@/data/tipos";
import { som } from "@/lib/som";
import { aleatorioEntre, Baralho, cn } from "@/lib/util";
import { CabecalhoRodada, Destaque } from "../comum/partes";

type Fase = { tipo: "tema" } | { tipo: "rolando"; duracaoMs: number } | { tipo: "explodiu" } | { tipo: "culpado"; id: string };

function Bomba({ duracaoMs, onExplodir }: { duracaoMs: number; onExplodir: () => void }) {
  const explodir = useEffectEvent(onExplodir);
  useEffect(() => {
    const explosao = window.setTimeout(() => explodir(), duracaoMs);
    const tique = window.setInterval(() => som.tique(), 750);
    return () => {
      window.clearTimeout(explosao);
      window.clearInterval(tique);
    };
  }, [duracaoMs]);

  return (
    <div className="flex flex-col items-center">
      <p className="animate-pulsar select-none text-[9rem] leading-none" aria-hidden>
        💣
      </p>
      <p className="mt-4 font-display text-3xl font-bold text-laranja">Fala um e PASSA!</p>
      <p className="mt-1 text-apagado">Ninguém sabe quando vai explodir…</p>
    </div>
  );
}

export default function BatataQuente() {
  const { jogadores, config, finalizar } = useJogo();
  const a = lerExtra(config, "tempoMin", 15);
  const b = lerExtra(config, "tempoMax", 45);
  const [min, max] = a <= b ? [a, b] : [b, a];
  const [inicio] = useState(() => {
    const baralho = new Baralho(doNivel(temas, config.nivel));
    return { baralho, primeiro: baralho.comprar() };
  });
  const [tema, setTema] = useState(inicio.primeiro);
  const [rodada, setRodada] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "tema" });
  const [pontos, setPontos] = useState<Record<string, number>>({});
  const ultima = rodada + 1 >= config.rodadas;

  const cabecalho = <CabecalhoRodada atual={rodada + 1} total={config.rodadas} />;

  if (fase.tipo === "tema") {
    return (
      <div>
        {cabecalho}
        <Destaque>
          <span className="block text-base font-semibold uppercase tracking-widest text-apagado">Tema</span>
          <span className="mt-1 block">{tema}</span>
        </Destaque>
        <p className="mt-4 text-center text-apagado">
          Quem estiver com o celular fala um item do tema e passa pro lado. Não pode repetir!
        </p>
        <div className="mt-6 grid gap-2">
          <Botao
            tamanho="xl"
            largo
            onClick={() => {
              som.destravar();
              setFase({ tipo: "rolando", duracaoMs: aleatorioEntre(min, max) * 1000 });
            }}
          >
            Acender o pavio 🔥
          </Botao>
          <Botao variante="secundario" largo onClick={() => setTema(inicio.baralho.comprar())}>
            🔀 Trocar tema
          </Botao>
        </div>
      </div>
    );
  }

  if (fase.tipo === "rolando") {
    return (
      <div className="flex min-h-[65dvh] flex-col justify-center">
        <p className="mb-6 text-center font-display text-2xl font-bold">{tema}</p>
        <Bomba
          duracaoMs={fase.duracaoMs}
          onExplodir={() => {
            som.explosao();
            setFase({ tipo: "explodiu" });
          }}
        />
      </div>
    );
  }

  return (
    <div className={cn("text-center", fase.tipo === "explodiu" && "animate-tremer")}>
      {cabecalho}
      <p className="animate-explodir text-[8rem] leading-none" aria-hidden>
        💥
      </p>
      <h2 className="mt-2 font-display text-4xl font-bold text-nao">BUUUM!</h2>
      {fase.tipo === "explodiu" ? (
        <>
          <p className="mt-2 text-lg">Com quem estava a batata?</p>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {jogadores.map((j) => (
              <li key={j.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPontos((p) => ({ ...p, [j.id]: (p[j.id] ?? 0) - 1 }));
                    setFase({ tipo: "culpado", id: j.id });
                  }}
                  className="flex min-h-16 w-full items-center gap-2 rounded-2xl border-2 border-borda bg-painel px-3 text-left font-semibold active:scale-[0.97]"
                >
                  <Avatar jogador={j} tamanho={32} /> <span className="truncate">{j.nome}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="mt-3 text-xl">
            <b>{jogadores.find((j) => j.id === fase.id)?.nome}</b> se queimou: −1 ponto 🔥
          </p>
          <Botao
            tamanho="xl"
            largo
            className="mt-8"
            onClick={() => {
              if (ultima) {
                const pior = Math.min(...jogadores.map((j) => pontos[j.id] ?? 0));
                const queimados = jogadores.filter((j) => (pontos[j.id] ?? 0) === pior && pior < 0);
                finalizar({
                  pontos,
                  manchete: "Acabou a batata!",
                  detalhes: queimados.length ? [`🔥 Mais queimado(a): ${queimados.map((j) => j.nome).join(", ")}`] : [],
                });
                return;
              }
              setRodada((r) => r + 1);
              setTema(inicio.baralho.comprar());
              setFase({ tipo: "tema" });
            }}
          >
            {ultima ? "Ver resultado final 🏁" : "Próxima rodada ➡️"}
          </Botao>
        </>
      )}
    </div>
  );
}
