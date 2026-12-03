"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/util";

/** Carta com animação de virar. `virada` controla qual lado aparece. */
export function CartaVirada({
  virada,
  frente,
  verso,
  onClick,
  className,
  corVerso = "#1b1610",
}: {
  virada: boolean;
  frente: ReactNode;
  verso: ReactNode;
  onClick?: () => void;
  className?: string;
  corVerso?: string;
}) {
  const conteudo = (
    <div className="carta-miolo grid h-full w-full" data-virada={virada}>
      <div className="carta-face col-start-1 row-start-1 flex items-center justify-center rounded-3xl border-2 border-pipoca/60 bg-gradient-to-br from-pipoca/25 via-painel to-laranja/20 p-6 text-center shadow-2xl">
        {frente}
      </div>
      <div
        className="carta-face carta-verso col-start-1 row-start-1 flex items-center justify-center rounded-3xl border-2 border-borda p-6 text-center shadow-2xl"
        style={{ background: corVerso }}
      >
        {verso}
      </div>
    </div>
  );

  return onClick ? (
    <button type="button" onClick={onClick} className={cn("carta-cena block w-full text-left", className)}>
      {conteudo}
    </button>
  ) : (
    <div className={cn("carta-cena w-full", className)}>{conteudo}</div>
  );
}
