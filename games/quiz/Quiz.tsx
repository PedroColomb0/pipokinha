"use client";

import { useState } from "react";
import { lerExtra, useJogo } from "@/components/jogo/contexto";
import { Roleta } from "@/components/jogo/Roleta";
import { TelaPasseOCelular } from "@/components/jogo/TelaPasseOCelular";
import { Timer } from "@/components/jogo/Timer";
import { Avatar, Botao } from "@/components/ui";
import { CATEGORIAS, perguntas } from "@/data/quiz";
import type { CategoriaQuiz, PerguntaQuiz } from "@/data/tipos";
import { som } from "@/lib/som";
import { Baralho, cn, embaralhar } from "@/lib/util";

interface Rodada {
  categoria: CategoriaQuiz;
  pergunta: PerguntaQuiz;
  opcoes: string[];
}

type Fase =
  | { tipo: "vez" }
  | { tipo: "pergunta"; r: Rodada }
  | { tipo: "resposta"; r: Rodada; escolhida: string | null };

export default function Quiz() {
  const { jogadores, config, finalizar } = useJogo();
  const meta = lerExtra(config, "meta", 5);
  const [baralhos] = useState(
    () =>
      Object.fromEntries(CATEGORIAS.map((c) => [c.id, new Baralho(perguntas[c.id])])) as Record<
        CategoriaQuiz,
        Baralho<PerguntaQuiz>
      >,
  );
  const [vez, setVez] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "vez" });
  const [pontos, setPontos] = useState<Record<string, number>>({});

  const jogador = jogadores[vez % jogadores.length];
  const placar = (
    <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
      {jogadores.map((j) => (
        <span
          key={j.id}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold",
            j.id === jogador.id ? "border-pipoca bg-pipoca/10" : "border-borda bg-painel",
          )}
        >
          <Avatar jogador={j} tamanho={20} />
          {j.nome} <span className="tabular-nums text-pipoca">{pontos[j.id] ?? 0}</span>
          <span className="text-apagado">/{meta}</span>
        </span>
      ))}
    </div>
  );

  function sortearPergunta(indice: number) {
    const categoria = CATEGORIAS[indice].id;
    const pergunta = baralhos[categoria].comprar();
    const r: Rodada = { categoria, pergunta, opcoes: embaralhar([pergunta.correta, ...pergunta.erradas]) };
    window.setTimeout(() => setFase({ tipo: "pergunta", r }), 700);
  }

  function responder(r: Rodada, escolhida: string | null) {
    const acertou = escolhida === r.pergunta.correta;
    if (acertou) {
      som.acerto();
      setPontos((p) => ({ ...p, [jogador.id]: (p[jogador.id] ?? 0) + 1 }));
    } else if (escolhida !== null) som.erro();
    setFase({ tipo: "resposta", r, escolhida });
  }

  if (fase.tipo === "vez") {
    return (
      <div>
        {placar}
        <TelaPasseOCelular key={vez} jogador={jogador} aviso="Sua vez de girar a roleta!" textoBotao="Sou eu, bora">
          <Roleta
            fatias={CATEGORIAS.map((c) => ({ rotulo: `${c.emoji} ${c.nome}`, cor: c.cor }))}
            onResultado={sortearPergunta}
          />
        </TelaPasseOCelular>
      </div>
    );
  }

  const r = fase.r;
  const cat = CATEGORIAS.find((c) => c.id === r.categoria)!;
  const respondida = fase.tipo === "resposta";
  const acertou = respondida && fase.escolhida === r.pergunta.correta;
  const venceu = acertou && (pontos[jogador.id] ?? 0) >= meta;

  return (
    <div>
      {placar}
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full px-3 py-1 text-sm font-bold text-fundo" style={{ background: cat.cor }}>
          {cat.emoji} {cat.nome}
        </span>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-apagado">
          <Avatar jogador={jogador} tamanho={22} /> {jogador.nome}
        </span>
      </div>
      <h2 className="animate-surgir font-display text-2xl font-bold leading-snug">{r.pergunta.pergunta}</h2>
      {!respondida && (
        <Timer key={"q" + vez} segundos={config.tempo} className="mt-4" onFim={() => responder(r, null)} />
      )}
      <ul className="mt-5 grid gap-2">
        {r.opcoes.map((op, i) => {
          const certa = op === r.pergunta.correta;
          const escolhida = respondida && fase.escolhida === op;
          return (
            <li key={op}>
              <button
                type="button"
                disabled={respondida}
                onClick={() => responder(r, op)}
                className={cn(
                  "flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold transition active:scale-[0.98] disabled:cursor-default",
                  !respondida && "border-borda bg-painel hover:border-pipoca/50",
                  respondida && certa && "border-sim bg-sim/20",
                  respondida && escolhida && !certa && "animate-tremer border-nao bg-nao/20",
                  respondida && !certa && !escolhida && "border-borda bg-painel opacity-50",
                )}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-painel-2 font-display">
                  {respondida && certa ? "✓" : respondida && escolhida ? "✗" : "ABCD"[i]}
                </span>
                {op}
              </button>
            </li>
          );
        })}
      </ul>

      {respondida && (
        <div className="mt-5 animate-surgir text-center">
          <p className={cn("font-display text-3xl font-bold", acertou ? "text-sim" : "text-nao")}>
            {acertou ? "Acertou! +1 🎉" : fase.escolhida === null ? "Tempo esgotado ⏰" : "Errou 😬"}
          </p>
          <Botao
            tamanho="xl"
            largo
            className="mt-5"
            onClick={() => {
              if (venceu) {
                finalizar({ pontos, manchete: `${jogador.nome} chegou em ${meta} pontos! 🧠` });
                return;
              }
              setVez((v) => v + 1);
              setFase({ tipo: "vez" });
            }}
          >
            {venceu ? "Ver resultado 🏁" : "Próximo ➡️"}
          </Botao>
        </div>
      )}
    </div>
  );
}
