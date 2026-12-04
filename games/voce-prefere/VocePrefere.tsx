"use client";

import { useState } from "react";
import { lerExtra, useJogo } from "@/components/jogo/contexto";
import { Timer } from "@/components/jogo/Timer";
import { Votacao } from "@/components/jogo/Votacao";
import { Avatar, Botao } from "@/components/ui";
import { dilemas } from "@/data/vocePrefere";
import { doNivel } from "@/data/tipos";
import { som } from "@/lib/som";
import { Baralho, cn, somarPontos } from "@/lib/util";
import { CabecalhoRodada } from "../comum/partes";

type Lado = "a" | "b";
type Fase =
  | { tipo: "dilema" }
  | { tipo: "votando" }
  | { tipo: "resultado"; votos: Record<string, Lado> }
  | { tipo: "defesa"; votos: Record<string, Lado>; minoria: Lado }
  | { tipo: "veredito"; votos: Record<string, Lado>; minoria: Lado };

const COR: Record<Lado, string> = { a: "#3b82f6", b: "#f97316" };

function VotoAberto({ dilema, onFim }: { dilema: [string, string]; onFim: (v: Record<string, Lado>) => void }) {
  const { jogadores } = useJogo();
  const [votos, setVotos] = useState<Record<string, Lado>>({});
  const todos = jogadores.every((j) => votos[j.id]);
  return (
    <div>
      <p className="mb-3 text-center text-apagado">Cada um toca na sua escolha:</p>
      <ul className="space-y-2">
        {jogadores.map((j) => (
          <li key={j.id} className="flex items-center gap-2 rounded-2xl bg-painel p-2">
            <Avatar jogador={j} tamanho={32} />
            <span className="min-w-0 flex-1 truncate font-semibold">{j.nome}</span>
            {(["a", "b"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => {
                  som.clique();
                  setVotos((v) => ({ ...v, [j.id]: l }));
                }}
                aria-pressed={votos[j.id] === l}
                aria-label={`${j.nome} prefere ${dilema[l === "a" ? 0 : 1]}`}
                className={cn("h-12 w-14 rounded-xl border-2 font-display text-lg font-bold transition", votos[j.id] === l ? "text-white" : "border-borda text-apagado")}
                style={votos[j.id] === l ? { background: COR[l], borderColor: COR[l] } : undefined}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </li>
        ))}
      </ul>
      <Botao tamanho="xl" largo className="sticky bottom-3 mt-4" disabled={!todos} onClick={() => onFim(votos)}>
        Revelar 📊
      </Botao>
    </div>
  );
}

export default function VocePrefere() {
  const { jogadores, config, finalizar } = useJogo();
  const secreta = lerExtra(config, "secreta", false);
  const [inicio] = useState(() => {
    const b = new Baralho(doNivel(dilemas, config.nivel));
    return { b, primeiro: b.comprar() };
  });
  const [dilema, setDilema] = useState(inicio.primeiro);
  const [rodada, setRodada] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "dilema" });
  const [pontos, setPontos] = useState<Record<string, number>>({});
  const ultima = rodada + 1 >= config.rodadas;

  function proxima() {
    if (ultima) return finalizar({ pontos });
    setRodada((r) => r + 1);
    setDilema(inicio.b.comprar());
    setFase({ tipo: "dilema" });
  }

  function apurar(votos: Record<string, Lado>) {
    som.vitoria();
    setFase({ tipo: "resultado", votos });
  }

  const cartaoOpcoes = (
    <div className="grid gap-3">
      {(["a", "b"] as const).map((l, i) => (
        <div key={l} className="animate-surgir rounded-3xl border-2 p-5 text-center" style={{ borderColor: COR[l], background: COR[l] + "1a", animationDelay: `${i * 120}ms` }}>
          <span className="font-display text-sm font-bold" style={{ color: COR[l] }}>
            {l.toUpperCase()}
          </span>
          <p className="font-display text-2xl font-bold leading-snug">{dilema[i]}</p>
        </div>
      ))}
    </div>
  );

  const cabecalho = <CabecalhoRodada atual={rodada + 1} total={config.rodadas} />;

  if (fase.tipo === "dilema") {
    return (
      <div>
        {cabecalho}
        <p className="mb-3 text-center font-display text-2xl font-bold">Você prefere…</p>
        {cartaoOpcoes}
        <Botao tamanho="xl" largo className="mt-6" onClick={() => setFase({ tipo: "votando" })}>
          Votar 🗳️
        </Botao>
      </div>
    );
  }

  if (fase.tipo === "votando") {
    return (
      <div>
        {cabecalho}
        {secreta ? (
          <Votacao
            eleitores={jogadores}
            opcoes={[
              { id: "a", rotulo: `A: ${dilema[0]}` },
              { id: "b", rotulo: `B: ${dilema[1]}` },
            ]}
            pergunta="Você prefere…"
            onFim={(v) => apurar(v as Record<string, Lado>)}
          />
        ) : (
          <>
            <p className="mb-1 text-center font-display text-lg font-bold">
              <span style={{ color: COR.a }}>A:</span> {dilema[0]}
            </p>
            <p className="mb-4 text-center font-display text-lg font-bold">
              <span style={{ color: COR.b }}>B:</span> {dilema[1]}
            </p>
            <VotoAberto dilema={dilema} onFim={apurar} />
          </>
        )}
      </div>
    );
  }

  const votos = fase.votos;
  const qa = Object.values(votos).filter((v) => v === "a").length;
  const qb = Object.values(votos).length - qa;
  const total = qa + qb || 1;
  const minoria: Lado | null = qa === qb || qa === 0 || qb === 0 ? null : qa < qb ? "a" : "b";
  const daMinoria = minoria ? jogadores.filter((j) => votos[j.id] === minoria) : [];

  const barras = (
    <div className="space-y-3">
      {(["a", "b"] as const).map((l, i) => {
        const q = l === "a" ? qa : qb;
        const pct = Math.round((q / total) * 100);
        return (
          <div key={l}>
            <div className="mb-1 flex justify-between gap-2 text-sm font-semibold">
              <span className="min-w-0">
                <span style={{ color: COR[l] }}>{l.toUpperCase()}</span> {dilema[i]}
              </span>
              <span className="shrink-0 font-display text-xl tabular-nums">{pct}%</span>
            </div>
            <div className="h-6 overflow-hidden rounded-full bg-painel-2">
              <div className="h-full origin-left animate-crescer rounded-full" style={{ width: `${pct}%`, background: COR[l], animationDelay: `${i * 200}ms` }} />
            </div>
            <p className="mt-1 text-xs text-apagado">
              {jogadores
                .filter((j) => votos[j.id] === l)
                .map((j) => j.nome)
                .join(", ") || "ninguém"}
            </p>
          </div>
        );
      })}
    </div>
  );

  if (fase.tipo === "resultado") {
    return (
      <div>
        {cabecalho}
        {barras}
        {minoria ? (
          <div className="mt-6 rounded-2xl border border-laranja/50 bg-laranja/10 p-4 text-center">
            <p className="font-display text-xl font-bold">Minoria, se explica! 🎤</p>
            <p className="mt-1 text-apagado">{daMinoria.map((j) => j.nome).join(", ")} tem 30s pra defender a escolha.</p>
            <Botao tamanho="xl" largo className="mt-4" onClick={() => setFase({ tipo: "defesa", votos, minoria })}>
              Começar defesa ⏱
            </Botao>
          </div>
        ) : (
          <div className="mt-6 text-center">
            <p className="font-display text-xl font-bold">
              {qa === qb ? "Empate! Ninguém precisa se explicar 🤝" : "Unanimidade! Que grupo previsível 😂"}
            </p>
            <Botao tamanho="xl" largo className="mt-4" onClick={proxima}>
              {ultima ? "Ver resultado final 🏁" : "Próximo dilema ➡️"}
            </Botao>
          </div>
        )}
      </div>
    );
  }

  if (fase.tipo === "defesa") {
    return (
      <div className="text-center">
        {cabecalho}
        <p className="text-6xl">🎤</p>
        <h2 className="mt-2 font-display text-2xl font-bold">Defesa da minoria</h2>
        <p className="mt-1 text-lg">
          Por que <b style={{ color: COR[fase.minoria] }}>{dilema[fase.minoria === "a" ? 0 : 1]}</b>?
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {daMinoria.map((j) => (
            <span key={j.id} className="flex items-center gap-1.5 rounded-full bg-painel px-3 py-1 font-semibold">
              <Avatar jogador={j} tamanho={22} /> {j.nome}
            </span>
          ))}
        </div>
        <Timer key={"def" + rodada} segundos={30} tamanho="lg" className="mt-6" onFim={() => setFase({ tipo: "veredito", votos, minoria: fase.minoria })} />
        <Botao variante="secundario" tamanho="lg" largo className="mt-6" onClick={() => setFase({ tipo: "veredito", votos, minoria: fase.minoria })}>
          Já se explicou
        </Botao>
      </div>
    );
  }

  return (
    <div className="text-center">
      {cabecalho}
      <h2 className="font-display text-3xl font-bold">Convenceu a galera?</h2>
      <p className="mt-1 text-apagado">Se a maioria achar que a defesa foi boa, a minoria ganha +2 cada.</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Botao
          variante="sucesso"
          tamanho="xl"
          onClick={() => {
            const ganho = Object.fromEntries(daMinoria.map((j) => [j.id, 2]));
            setPontos((p) => somarPontos(p, ganho));
            som.acerto();
            proxima();
          }}
        >
          Convenceu 👏
        </Botao>
        <Botao variante="perigo" tamanho="xl" onClick={proxima}>
          Nada a ver 👎
        </Botao>
      </div>
      <p className="mt-4 text-sm text-apagado">{daMinoria.map((j) => j.nome).join(", ")}</p>
    </div>
  );
}
