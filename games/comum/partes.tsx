"use client";

import type { ReactNode } from "react";
import { Avatar } from "@/components/ui";
import type { Jogador } from "@/lib/store";
import { cn } from "@/lib/util";

export function CabecalhoRodada({ atual, total, extra }: { atual: number; total: number; extra?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2 text-sm font-semibold text-apagado">
      <span className="rounded-full bg-painel-2 px-3 py-1">
        Rodada {atual} de {total}
      </span>
      {extra}
    </div>
  );
}

/** Grade de jogadores pra tocar (selecionar um ou vários) */
export function GradeJogadores({
  jogadores,
  selecionados,
  onToggle,
  desabilitados,
  marca,
}: {
  jogadores: Jogador[];
  selecionados: string[];
  onToggle: (id: string) => void;
  desabilitados?: string[];
  marca?: (j: Jogador) => ReactNode;
}) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {jogadores.map((j) => {
        const ativo = selecionados.includes(j.id);
        const off = desabilitados?.includes(j.id);
        return (
          <li key={j.id}>
            <button
              type="button"
              disabled={off}
              aria-pressed={ativo}
              onClick={() => onToggle(j.id)}
              className={cn(
                "flex min-h-16 w-full items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left transition active:scale-[0.97]",
                ativo ? "bg-pipoca/15" : "border-borda bg-painel",
                off && "opacity-35",
              )}
              style={ativo ? { borderColor: j.cor } : undefined}
            >
              <Avatar jogador={j} tamanho={36} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{j.nome}</span>
                {marca && <span className="block text-xs text-apagado">{marca(j)}</span>}
              </span>
              {ativo && <span aria-hidden>✅</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Texto grande de destaque (pergunta, frase, tema) */
export function Destaque({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "animate-surgir rounded-3xl border-2 border-pipoca/40 bg-gradient-to-br from-painel-2 to-painel p-6 text-center font-display text-2xl font-bold leading-snug sm:text-3xl",
        className,
      )}
    >
      {children}
    </div>
  );
}
