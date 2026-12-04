"use client";

import { useState } from "react";
import { CartaVirada } from "@/components/jogo/CartaVirada";
import { useJogo } from "@/components/jogo/contexto";
import { Sorteio } from "@/components/jogo/Roleta";
import { Avatar, Botao } from "@/components/ui";
import { desafios, verdades } from "@/data/verdadeOuDesafio";
import { doNivel } from "@/data/tipos";
import type { Jogador } from "@/lib/store";
import { som } from "@/lib/som";
import { Baralho } from "@/lib/util";
import { CabecalhoRodada } from "../comum/partes";

type Tipo = "verdade" | "desafio";
type Fase =
  | { tipo: "sorteio" }
  | { tipo: "escolha"; jogador: Jogador }
  | { tipo: "carta"; jogador: Jogador; qual: Tipo; texto: string; virada: boolean };

export default function VerdadeDesafio() {
  const { jogadores, config, finalizar } = useJogo();
  const [baralhos] = useState(() => ({
    verdade: new Baralho(doNivel(verdades, config.nivel)),
    desafio: new Baralho(doNivel(desafios, config.nivel)),
  }));
  const [rodada, setRodada] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "sorteio" });
  const [ultimo, setUltimo] = useState<string | null>(null);
  const [pontos, setPontos] = useState<Record<string, number>>({});
  const ultima = rodada + 1 >= config.rodadas;

  const candidatos = jogadores.length > 2 ? jogadores.filter((j) => j.id !== ultimo) : jogadores;

  function terminarVez(jogador: Jogador, delta: number) {
    if (delta > 0) som.acerto();
    else som.erro();
    const novos = { ...pontos, [jogador.id]: (pontos[jogador.id] ?? 0) + delta };
    setPontos(novos);
    if (ultima) return finalizar({ pontos: novos });
    setUltimo(jogador.id);
    setRodada((r) => r + 1);
    setFase({ tipo: "sorteio" });
  }

  const cabecalho = <CabecalhoRodada atual={rodada + 1} total={config.rodadas} />;

  if (fase.tipo === "sorteio") {
    return (
      <div>
        {cabecalho}
        <h2 className="mb-4 text-center font-display text-2xl font-bold">Quem vai encarar?</h2>
        <Sorteio
          key={rodada}
          itens={candidatos.map((j) => j.nome)}
          textoBotao="Sortear vítima 🎲"
          onResultado={(i) => {
            const jogador = candidatos[i];
            window.setTimeout(() => setFase({ tipo: "escolha", jogador }), 900);
          }}
        />
      </div>
    );
  }

  if (fase.tipo === "escolha") {
    const j = fase.jogador;
    return (
      <div className="text-center">
        {cabecalho}
        <div className="flex animate-pular flex-col items-center">
          <Avatar jogador={j} tamanho={80} />
          <p className="mt-3 font-display text-4xl font-bold" style={{ color: j.cor }}>
            {j.nome}
          </p>
        </div>
        <p className="mt-2 text-lg text-apagado">Verdade ou desafio?</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {(["verdade", "desafio"] as const).map((qual) => (
            <button
              key={qual}
              type="button"
              onClick={() => {
                som.clique();
                setFase({ tipo: "carta", jogador: j, qual, texto: baralhos[qual].comprar(), virada: false });
              }}
              className={
                "flex min-h-40 flex-col items-center justify-center rounded-3xl border-2 font-display text-2xl font-bold transition active:scale-95 " +
                (qual === "verdade" ? "border-sky-400/60 bg-sky-500/15 text-sky-300" : "border-nao/60 bg-nao/15 text-red-300")
              }
            >
              <span className="text-5xl" aria-hidden>
                {qual === "verdade" ? "😇" : "😈"}
              </span>
              {qual === "verdade" ? "Verdade" : "Desafio"}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const j = fase.jogador;
  const ehVerdade = fase.qual === "verdade";
  return (
    <div>
      {cabecalho}
      <p className="mb-3 flex items-center justify-center gap-2 text-lg">
        <Avatar jogador={j} tamanho={28} /> <b>{j.nome}</b> escolheu {ehVerdade ? "verdade 😇" : "desafio 😈"}
      </p>
      <CartaVirada
        virada={fase.virada}
        onClick={fase.virada ? undefined : () => setFase({ ...fase, virada: true })}
        className="min-h-72"
        corVerso={ehVerdade ? "#0c2a3d" : "#3d0c12"}
        frente={
          <div>
            <p className="text-7xl" aria-hidden>
              {ehVerdade ? "😇" : "😈"}
            </p>
            <p className="mt-3 font-display text-3xl font-bold">{ehVerdade ? "VERDADE" : "DESAFIO"}</p>
            <p className="mt-2 text-apagado">Toque pra virar</p>
          </div>
        }
        verso={<p className="font-display text-2xl font-bold leading-snug sm:text-3xl">{fase.texto}</p>}
      />
      {fase.virada && (
        <div className="mt-5 grid animate-surgir grid-cols-2 gap-2">
          <Botao variante="sucesso" tamanho="xl" onClick={() => terminarVez(j, 1)}>
            Cumpriu ✅ +1
          </Botao>
          <Botao variante="perigo" tamanho="xl" onClick={() => terminarVez(j, -1)}>
            Pular 🐔 −1
          </Botao>
        </div>
      )}
    </div>
  );
}
