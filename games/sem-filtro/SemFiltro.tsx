"use client";

import { useState, type ReactNode } from "react";
import { useJogo } from "@/components/jogo/contexto";
import { TelaPasseOCelular } from "@/components/jogo/TelaPasseOCelular";
import { Avatar, Botao } from "@/components/ui";
import { frases, respostas } from "@/data/semFiltro";
import { doNivel } from "@/data/tipos";
import { som } from "@/lib/som";
import { Baralho, cn, embaralhar } from "@/lib/util";
import { CabecalhoRodada } from "../comum/partes";

const LACUNA = "____";
const TAM_MAO = 7;

function capitalizar(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Mostra a frase com a resposta encaixada na lacuna */
export function FraseComResposta({ frase, resposta }: { frase: string; resposta?: string }) {
  const [antes, depois = ""] = frase.split(LACUNA);
  const lacuna: ReactNode = resposta ? (
    <span className="rounded-md bg-pipoca/20 px-1 text-pipoca">
      {antes.trim() === "" ? capitalizar(resposta) : resposta}
    </span>
  ) : (
    <span className="inline-block w-24 border-b-4 border-pipoca align-baseline" />
  );
  if (!frase.includes(LACUNA)) {
    return (
      <>
        {frase} {resposta && <span className="block text-pipoca">{capitalizar(resposta)}</span>}
      </>
    );
  }
  return (
    <>
      {antes}
      {lacuna}
      {depois}
    </>
  );
}

type Fase =
  | { tipo: "frase" }
  | { tipo: "escolha"; indice: number }
  | { tipo: "julgar" }
  | { tipo: "revelar"; vencedor: string };

interface Jogada {
  jogadorId: string;
  carta: string;
}

export default function SemFiltro() {
  const { jogadores, config, finalizar } = useJogo();
  const [inicio] = useState(() => {
    const bf = new Baralho(doNivel(frases, config.nivel));
    const br = new Baralho(doNivel(respostas, config.nivel));
    const maos: Record<string, string[]> = {};
    for (const j of jogadores) maos[j.id] = br.comprarVarios(TAM_MAO);
    return { bf, br, maos, frase: bf.comprar() };
  });
  const { bf, br } = inicio;
  const [maos, setMaos] = useState(inicio.maos);
  const [frase, setFrase] = useState(inicio.frase);
  const [rodada, setRodada] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "frase" });
  const [jogadas, setJogadas] = useState<Jogada[]>([]);
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [pontos, setPontos] = useState<Record<string, number>>({});

  const n = jogadores.length;
  const juiz = jogadores[rodada % n];
  const outros = Array.from({ length: n - 1 }, (_, i) => jogadores[(rodada + 1 + i) % n]);
  const ultima = rodada + 1 >= config.rodadas;

  function jogarCarta(jogadorId: string, carta: string, indice: number) {
    som.clique();
    const novas = [...jogadas, { jogadorId, carta }];
    setMaos((m) => ({
      ...m,
      [jogadorId]: [...m[jogadorId].filter((c) => c !== carta), br.comprar()],
    }));
    setSelecionada(null);
    if (indice + 1 < outros.length) {
      setJogadas(novas);
      setFase({ tipo: "escolha", indice: indice + 1 });
    } else {
      setJogadas(embaralhar(novas));
      setFase({ tipo: "julgar" });
    }
  }

  function proximaRodada() {
    if (ultima) {
      finalizar({ pontos });
      return;
    }
    setRodada((r) => r + 1);
    setFrase(bf.comprar());
    setJogadas([]);
    setSelecionada(null);
    setFase({ tipo: "frase" });
  }

  const cabecalho = (
    <CabecalhoRodada
      atual={rodada + 1}
      total={config.rodadas}
      extra={
        <span className="flex items-center gap-1.5">
          ⚖️ Juiz: <Avatar jogador={juiz} tamanho={22} /> {juiz.nome}
        </span>
      }
    />
  );

  if (fase.tipo === "frase") {
    return (
      <div>
        {cabecalho}
        <div className="animate-surgir rounded-3xl bg-texto p-6 font-display text-2xl font-bold leading-snug text-fundo shadow-2xl sm:text-3xl">
          <FraseComResposta frase={frase} />
        </div>
        <p className="mt-4 text-center text-apagado">
          {juiz.nome} lê a frase em voz alta. Depois cada um escolhe sua carta em segredo.
        </p>
        <Botao tamanho="xl" largo className="mt-6" onClick={() => setFase({ tipo: "escolha", indice: 0 })}>
          Bora escolher as cartas 🃏
        </Botao>
      </div>
    );
  }

  if (fase.tipo === "escolha") {
    const jogador = outros[fase.indice];
    const mao = maos[jogador.id] ?? [];
    return (
      <div>
        {cabecalho}
        <TelaPasseOCelular key={jogador.id + rodada} jogador={jogador} aviso={`Carta ${fase.indice + 1} de ${outros.length}. O juiz não pode ver!`}>
          <div className="rounded-3xl bg-texto p-5 font-display text-xl font-bold leading-snug text-fundo">
            <FraseComResposta frase={frase} resposta={selecionada ?? undefined} />
          </div>
          <p className="mb-2 mt-4 text-sm font-semibold uppercase tracking-widest text-apagado">
            Sua mão, {jogador.nome}
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {mao.map((c, i) => (
              <li key={c + i}>
                <button
                  type="button"
                  onClick={() => setSelecionada(c)}
                  aria-pressed={selecionada === c}
                  className={cn(
                    "flex min-h-16 w-full items-center rounded-2xl border-2 bg-painel px-4 py-3 text-left font-semibold leading-snug transition active:scale-[0.98]",
                    selecionada === c ? "border-pipoca bg-pipoca/15" : "border-borda",
                  )}
                >
                  {capitalizar(c)}
                </button>
              </li>
            ))}
          </ul>
          <Botao
            tamanho="xl"
            largo
            className="sticky bottom-3 mt-4"
            disabled={!selecionada}
            onClick={() => selecionada && jogarCarta(jogador.id, selecionada, fase.indice)}
          >
            Jogar essa carta 🔥
          </Botao>
        </TelaPasseOCelular>
      </div>
    );
  }

  if (fase.tipo === "julgar") {
    return (
      <div>
        {cabecalho}
        <TelaPasseOCelular
          key={"juiz" + rodada}
          jogador={juiz}
          aviso="Hora de julgar! Leia todas em voz alta."
          textoBotao="Sou o juiz, mostra"
        >
          <p className="mb-3 text-center text-apagado">Toque na mais engraçada:</p>
          <ul className="space-y-2">
            {jogadas.map((jg) => (
              <li key={jg.jogadorId}>
                <button
                  type="button"
                  onClick={() => setSelecionada(jg.jogadorId)}
                  aria-pressed={selecionada === jg.jogadorId}
                  className={cn(
                    "w-full rounded-2xl border-2 bg-painel p-4 text-left font-display text-lg font-semibold leading-snug transition active:scale-[0.99]",
                    selecionada === jg.jogadorId ? "border-pipoca bg-pipoca/10" : "border-borda",
                  )}
                >
                  <FraseComResposta frase={frase} resposta={jg.carta} />
                </button>
              </li>
            ))}
          </ul>
          <Botao
            tamanho="xl"
            largo
            className="sticky bottom-3 mt-4"
            disabled={!selecionada}
            onClick={() => {
              if (!selecionada) return;
              som.vitoria();
              setPontos((p) => ({ ...p, [selecionada]: (p[selecionada] ?? 0) + 1 }));
              setFase({ tipo: "revelar", vencedor: selecionada });
              setSelecionada(null);
            }}
          >
            Essa é a melhor 🏆
          </Botao>
        </TelaPasseOCelular>
      </div>
    );
  }

  const vencedor = jogadores.find((j) => j.id === fase.vencedor)!;
  const cartaVencedora = jogadas.find((jg) => jg.jogadorId === fase.vencedor)!;
  return (
    <div>
      {cabecalho}
      <div className="animate-surgir text-center">
        <p className="animate-explodir text-6xl" aria-hidden>
          🏆
        </p>
        <div className="mt-3 flex items-center justify-center gap-2">
          <Avatar jogador={vencedor} tamanho={40} />
          <p className="font-display text-3xl font-bold" style={{ color: vencedor.cor }}>
            {vencedor.nome} +1
          </p>
        </div>
      </div>
      <div className="mt-4 rounded-3xl bg-texto p-5 font-display text-xl font-bold leading-snug text-fundo">
        <FraseComResposta frase={frase} resposta={cartaVencedora.carta} />
      </div>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-widest text-apagado">Quem jogou o quê</p>
      <ul className="space-y-1.5">
        {jogadas
          .filter((jg) => jg.jogadorId !== fase.vencedor)
          .map((jg) => {
            const j = jogadores.find((x) => x.id === jg.jogadorId)!;
            return (
              <li key={jg.jogadorId} className="flex items-start gap-2 rounded-xl bg-painel p-3">
                <Avatar jogador={j} tamanho={28} />
                <span className="text-sm">
                  <b>{j.nome}:</b> {jg.carta}
                </span>
              </li>
            );
          })}
      </ul>
      <Botao tamanho="xl" largo className="mt-6" onClick={proximaRodada}>
        {ultima ? "Ver resultado final 🏁" : "Próxima rodada ➡️"}
      </Botao>
    </div>
  );
}
