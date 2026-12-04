"use client";

import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { useJogo } from "@/components/jogo/contexto";
import { TelaPasseOCelular } from "@/components/jogo/TelaPasseOCelular";
import { Timer } from "@/components/jogo/Timer";
import { Botao } from "@/components/ui";
import type { Jogador } from "@/lib/store";
import { som } from "@/lib/som";
import { cn } from "@/lib/util";

export interface Equipe {
  id: string;
  nome: string;
  emoji: string;
  cor: string;
  membros: Jogador[];
}

type Fase =
  | { tipo: "preparar" }
  | { tipo: "contagem" }
  | { tipo: "jogando" }
  | { tipo: "fimVez"; acertos: number; erros: number };

function Contagem({ onFim }: { onFim: () => void }) {
  const [n, setN] = useState(3);
  const terminar = useEffectEvent(onFim);
  useEffect(() => {
    if (n === 0) {
      terminar();
      return;
    }
    som.tique();
    const t = window.setTimeout(() => setN((x) => x - 1), 800);
    return () => window.clearTimeout(t);
  }, [n]);
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center">
      <p className="text-apagado">Coloca o celular na testa, tela pra galera!</p>
      <p key={n} className="mt-4 animate-pular font-display text-[10rem] font-bold leading-none text-pipoca">
        {n}
      </p>
    </div>
  );
}

/**
 * Motor dos jogos de "vez com tempo": Mímica, Palavra Proibida, Quem Sou Eu.
 * Cada equipe (time ou jogador sozinho) joga uma vez por volta.
 */
export function TurnosCronometrados<T>({
  equipes,
  comprar,
  renderItem,
  rotulo,
  modo,
  verbo,
  buzina = false,
}: {
  equipes: Equipe[];
  comprar: () => T;
  renderItem: (item: T) => ReactNode;
  /** texto curto do item pro resumo da vez */
  rotulo: (item: T) => string;
  /** mostra o botão de buzina (falou palavra proibida: -1) */
  buzina?: boolean;
  /** performer: só quem joga vê o item. testa: celular na testa, a galera vê. */
  modo: "performer" | "testa";
  verbo: string;
}) {
  const { config, finalizar } = useJogo();
  const [volta, setVolta] = useState(0);
  const [indice, setIndice] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "preparar" });
  const [item, setItem] = useState<T | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [erros, setErros] = useState(0);
  const [placar, setPlacar] = useState<Record<string, number>>({});
  const [historico, setHistorico] = useState<{ item: T; ok: boolean }[]>([]);

  const equipe = equipes[indice];
  const performer = equipe.membros[volta % equipe.membros.length];
  const ultimaVez = volta + 1 >= config.rodadas && indice + 1 >= equipes.length;

  function comecar() {
    setItem(comprar());
    setAcertos(0);
    setErros(0);
    setHistorico([]);
    setFase({ tipo: "jogando" });
  }

  function marcar(ok: boolean, buzina = false) {
    if (!item) return;
    if (ok) {
      som.acerto();
      setAcertos((a) => a + 1);
    } else if (buzina) {
      som.buzina();
      setErros((e) => e + 1);
    } else som.clique();
    setHistorico((h) => [...h, { item, ok }]);
    setItem(comprar());
  }

  function terminarVez() {
    const ganho = acertos - erros;
    setPlacar((p) => ({ ...p, [equipe.id]: (p[equipe.id] ?? 0) + ganho }));
    setFase({ tipo: "fimVez", acertos, erros });
  }

  function proxima() {
    if (ultimaVez) {
      const pontos: Record<string, number> = {};
      for (const e of equipes) for (const m of e.membros) pontos[m.id] = placar[e.id] ?? 0;
      const melhor = Math.max(...equipes.map((e) => placar[e.id] ?? 0));
      const campeoes = equipes.filter((e) => (placar[e.id] ?? 0) === melhor);
      finalizar({
        pontos,
        manchete: campeoes.length === 1 ? `${campeoes[0].emoji} ${campeoes[0].nome} venceu!` : "Empate!",
        detalhes: equipes.map((e) => `${e.emoji} ${e.nome}: ${placar[e.id] ?? 0}`),
      });
      return;
    }
    if (indice + 1 < equipes.length) setIndice(indice + 1);
    else {
      setIndice(0);
      setVolta((v) => v + 1);
    }
    setFase({ tipo: "preparar" });
  }

  const tabela = (
    <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
      {equipes.map((e) => (
        <span
          key={e.id}
          className={cn("shrink-0 rounded-full border px-3 py-1 text-sm font-semibold", e.id === equipe.id ? "bg-painel-2" : "border-borda bg-painel")}
          style={e.id === equipe.id ? { borderColor: e.cor } : undefined}
        >
          {e.emoji} {e.nome} <span className="tabular-nums text-pipoca">{placar[e.id] ?? 0}</span>
        </span>
      ))}
    </div>
  );

  if (fase.tipo === "preparar") {
    const conteudo = (
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-apagado">
          Volta {volta + 1} de {config.rodadas}
        </p>
        <p className="mt-2 font-display text-3xl font-bold" style={{ color: equipe.cor }}>
          {equipe.emoji} {equipe.nome}
        </p>
        <p className="mt-4 text-lg">
          Quem {verbo}: <b>{performer.nome}</b>
        </p>
        <p className="mt-1 text-apagado">{config.tempo} segundos. Acertou: +1.</p>
        <Botao tamanho="xl" largo className="mt-8" onClick={() => (modo === "testa" ? setFase({ tipo: "contagem" }) : comecar())}>
          Valendo! ⏱
        </Botao>
      </div>
    );
    return (
      <div>
        {tabela}
        {modo === "performer" ? (
          <TelaPasseOCelular key={`${volta}-${indice}`} jogador={performer} aviso={`Só você pode ver as palavras. Você ${verbo}!`}>
            {conteudo}
          </TelaPasseOCelular>
        ) : (
          conteudo
        )}
      </div>
    );
  }

  if (fase.tipo === "contagem") return <Contagem onFim={comecar} />;

  if (fase.tipo === "jogando" && item !== null) {
    if (modo === "testa") {
      return (
        <div className="fixed inset-0 z-[60] flex flex-col bg-fundo p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Timer key={`t${volta}-${indice}`} segundos={config.tempo} tamanho="sm" onFim={terminarVez} />
          <div className="flex flex-1 items-center justify-center px-2 text-center">{renderItem(item)}</div>
          <div className="grid h-28 grid-cols-2 gap-3">
            <button type="button" onClick={() => marcar(false)} className="rounded-3xl bg-nao font-display text-2xl font-bold text-white active:scale-95">
              Passou ⏭
            </button>
            <button type="button" onClick={() => marcar(true)} className="rounded-3xl bg-sim font-display text-2xl font-bold text-white active:scale-95">
              Acertou ✅
            </button>
          </div>
          <p className="mt-2 text-center text-sm text-apagado">
            {performer.nome}: {acertos} acerto{acertos === 1 ? "" : "s"}
          </p>
        </div>
      );
    }
    return (
      <div>
        {tabela}
        <Timer key={`t${volta}-${indice}`} segundos={config.tempo} tamanho="lg" onFim={terminarVez} />
        <div key={historico.length} className="mt-5 animate-surgir">
          {renderItem(item)}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Botao variante="secundario" tamanho="xl" onClick={() => marcar(false)}>
            Pular ⏭
          </Botao>
          <Botao variante="sucesso" tamanho="xl" onClick={() => marcar(true)}>
            Acertou ✅
          </Botao>
          {buzina && (
            <Botao variante="perigo" tamanho="xl" className="col-span-2" onClick={() => marcar(false, true)}>
              📯 BUZINA! Falou proibida (−1)
            </Botao>
          )}
        </div>
        <p className="mt-3 text-center text-apagado">
          {acertos} acerto{acertos === 1 ? "" : "s"}
          {erros > 0 && ` · ${erros} buzinada${erros === 1 ? "" : "s"}`}
        </p>
      </div>
    );
  }

  if (fase.tipo === "fimVez") {
    return (
      <div className="text-center">
        {tabela}
        <p className="animate-explodir text-7xl">⏰</p>
        <h2 className="mt-3 font-display text-3xl font-bold">Acabou o tempo!</h2>
        <p className="mt-2 text-xl">
          {equipe.emoji} {equipe.nome}:{" "}
          <b className="text-pipoca">
            {fase.acertos - fase.erros >= 0 ? "+" : ""}
            {fase.acertos - fase.erros}
          </b>
        </p>
        {historico.length > 0 && (
          <ul className="mt-4 flex flex-wrap justify-center gap-1.5">
            {historico.map((h, i) => (
              <li key={i} className={cn("rounded-full px-3 py-1 text-sm", h.ok ? "bg-sim/20 text-green-300" : "bg-painel text-apagado line-through")}>
                {rotulo(h.item)}
              </li>
            ))}
          </ul>
        )}
        <Botao tamanho="xl" largo className="mt-8" onClick={proxima}>
          {ultimaVez ? "Ver resultado final 🏁" : "Próxima vez ➡️"}
        </Botao>
      </div>
    );
  }

  return null;
}
