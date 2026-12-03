"use client";

import { useState, type ReactNode } from "react";
import { Avatar, Botao } from "@/components/ui";
import type { Jogador } from "@/lib/store";
import { som } from "@/lib/som";
import { cn } from "@/lib/util";
import { TelaPasseOCelular } from "./TelaPasseOCelular";

export interface OpcaoVoto {
  id: string;
  rotulo: string;
  jogador?: Jogador;
}

/**
 * Votação secreta: o celular passa de eleitor em eleitor, cada um vota escondido.
 * No fim chama onFim com { eleitorId: opcaoId }.
 */
export function Votacao({
  eleitores,
  opcoes,
  pergunta,
  permitirVotoProprio = true,
  textoRevelar = "Revelar resultado",
  onFim,
}: {
  eleitores: Jogador[];
  opcoes: OpcaoVoto[];
  pergunta: ReactNode;
  permitirVotoProprio?: boolean;
  textoRevelar?: string;
  onFim: (votos: Record<string, string>) => void;
}) {
  const [indice, setIndice] = useState(0);
  const [votos, setVotos] = useState<Record<string, string>>({});
  const [escolha, setEscolha] = useState<string | null>(null);

  if (indice >= eleitores.length) {
    return (
      <div className="flex min-h-[50dvh] animate-surgir flex-col items-center justify-center text-center">
        <p className="text-6xl" aria-hidden>
          🗳️
        </p>
        <p className="mt-4 font-display text-3xl font-bold">Todo mundo votou!</p>
        <p className="mt-2 text-apagado">Coloca o celular no meio da roda.</p>
        <Botao tamanho="xl" className="mt-8 w-full max-w-sm" onClick={() => onFim(votos)}>
          {textoRevelar}
        </Botao>
      </div>
    );
  }

  const eleitor = eleitores[indice];
  const disponiveis = opcoes.filter((o) => permitirVotoProprio || o.id !== eleitor.id);

  return (
    <TelaPasseOCelular key={eleitor.id + indice} jogador={eleitor} aviso={`Voto ${indice + 1} de ${eleitores.length}. É secreto!`}>
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-apagado">
          Voto de {eleitor.nome}
        </p>
        <div className="mt-2 font-display text-2xl font-bold leading-snug">{pergunta}</div>
      </div>
      <ul className={cn("mt-5 grid gap-2", disponiveis.length > 4 && "grid-cols-2")}>
        {disponiveis.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              onClick={() => {
                som.clique();
                setEscolha(o.id);
              }}
              aria-pressed={escolha === o.id}
              className={cn(
                "flex min-h-14 w-full items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left font-semibold transition active:scale-[0.98]",
                escolha === o.id
                  ? "border-pipoca bg-pipoca/15 text-pipoca"
                  : "border-borda bg-painel hover:border-borda/80",
              )}
            >
              {o.jogador && <Avatar jogador={o.jogador} tamanho={32} />}
              <span className="min-w-0 break-words leading-tight">{o.rotulo}</span>
            </button>
          </li>
        ))}
      </ul>
      <Botao
        tamanho="xl"
        largo
        className="sticky bottom-3 mt-5"
        disabled={!escolha}
        onClick={() => {
          if (!escolha) return;
          setVotos((v) => ({ ...v, [eleitor.id]: escolha }));
          setEscolha(null);
          setIndice((i) => i + 1);
        }}
      >
        Confirmar voto ✅
      </Botao>
    </TelaPasseOCelular>
  );
}
