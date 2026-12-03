"use client";

import { useState } from "react";
import { lerExtra, useJogo } from "@/components/jogo/contexto";
import { Votacao } from "@/components/jogo/Votacao";
import { Avatar, Botao } from "@/components/ui";
import { perguntas } from "@/data/quemEMaisProvavel";
import { doNivel } from "@/data/tipos";
import { Baralho, contarVotos, maisVotados, somarPontos } from "@/lib/util";
import { CabecalhoRodada, Destaque } from "../comum/partes";

type Fase = "pergunta" | "votando" | "resultado";

export default function MaisProvavel() {
  const { jogadores, config, finalizar } = useJogo();
  const votoProprio = lerExtra(config, "votoProprio", true);
  const [inicio] = useState(() => {
    const b = new Baralho(doNivel(perguntas, config.nivel));
    return { b, primeira: b.comprar() };
  });
  const [pergunta, setPergunta] = useState(inicio.primeira);
  const [rodada, setRodada] = useState(0);
  const [fase, setFase] = useState<Fase>("pergunta");
  const [votos, setVotos] = useState<Record<string, string>>({});
  const [pontos, setPontos] = useState<Record<string, number>>({});
  const ultima = rodada + 1 >= config.rodadas;

  const titulo = (
    <>
      Quem é mais provável de <span className="text-pipoca">{pergunta}</span>?
    </>
  );

  if (fase === "pergunta") {
    return (
      <div>
        <CabecalhoRodada atual={rodada + 1} total={config.rodadas} />
        <Destaque>{titulo}</Destaque>
        <p className="mt-4 text-center text-apagado">Leiam em voz alta. Cada um vai votar em segredo.</p>
        <Botao tamanho="xl" largo className="mt-6" onClick={() => setFase("votando")}>
          Começar votação 🗳️
        </Botao>
      </div>
    );
  }

  if (fase === "votando") {
    return (
      <div>
        <CabecalhoRodada atual={rodada + 1} total={config.rodadas} />
        <Votacao
          eleitores={jogadores}
          opcoes={jogadores.map((j) => ({ id: j.id, rotulo: j.nome, jogador: j }))}
          pergunta={titulo}
          permitirVotoProprio={votoProprio}
          onFim={(v) => {
            const topo = maisVotados(v);
            const acertos: Record<string, number> = {};
            for (const [eleitor, alvo] of Object.entries(v)) if (topo.includes(alvo)) acertos[eleitor] = 1;
            setPontos((p) => somarPontos(p, acertos));
            setVotos(v);
            setFase("resultado");
          }}
        />
      </div>
    );
  }

  const ranking = contarVotos(votos);
  const total = Object.keys(votos).length;
  const topo = maisVotados(votos);
  const porId = new Map(jogadores.map((j) => [j.id, j]));
  const acertaram = Object.entries(votos)
    .filter(([, alvo]) => topo.includes(alvo))
    .map(([e]) => porId.get(e)!.nome);

  return (
    <div>
      <CabecalhoRodada atual={rodada + 1} total={config.rodadas} />
      <p className="text-center text-apagado">{titulo}</p>
      <div className="mt-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-apagado">O grupo decidiu</p>
        <div className="mt-2 flex animate-pular flex-wrap items-center justify-center gap-3">
          {topo.map((id) => {
            const j = porId.get(id)!;
            return (
              <span key={id} className="flex items-center gap-2">
                <Avatar jogador={j} tamanho={56} />
                <span className="font-display text-4xl font-bold" style={{ color: j.cor }}>
                  {j.nome}
                </span>
              </span>
            );
          })}
        </div>
        {topo.length > 1 && <p className="mt-1 text-apagado">Empate! Dividam a culpa.</p>}
      </div>

      <ol className="mt-6 space-y-2">
        {ranking.map(([id, n], i) => {
          const j = porId.get(id)!;
          return (
            <li key={id} className="animate-surgir" style={{ animationDelay: `${300 + i * 150}ms` }}>
              <div className="mb-1 flex items-center justify-between text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <Avatar jogador={j} tamanho={24} /> {j.nome}
                </span>
                <span className="tabular-nums text-apagado">
                  {n} {n === 1 ? "voto" : "votos"}
                </span>
              </div>
              <div className="h-4 overflow-hidden rounded-full bg-painel-2">
                <div
                  className="h-full origin-left animate-crescer rounded-full"
                  style={{ width: `${(n / total) * 100}%`, background: j.cor, animationDelay: `${300 + i * 150}ms` }}
                />
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 rounded-2xl bg-painel p-3 text-center text-sm">
        {acertaram.length > 0 ? (
          <>
            🧠 Leram a mente do grupo (+1): <b>{acertaram.join(", ")}</b>
          </>
        ) : (
          "Ninguém leu a mente do grupo."
        )}
      </p>

      <Botao
        tamanho="xl"
        largo
        className="mt-6"
        onClick={() => {
          if (ultima) return finalizar({ pontos });
          setRodada((r) => r + 1);
          setPergunta(inicio.b.comprar());
          setFase("pergunta");
        }}
      >
        {ultima ? "Ver resultado final 🏁" : "Próxima pergunta ➡️"}
      </Botao>
    </div>
  );
}
