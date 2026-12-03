"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { som } from "@/lib/som";
import { cn, formatarTempo } from "@/lib/util";

/**
 * Timer regressivo. Para reiniciar, troque a `key`.
 * Toca bip nos 3 últimos segundos e alarme + vibração ao acabar.
 */
export function Timer({
  segundos,
  onFim,
  pausado = false,
  tamanho = "md",
  controles = false,
  className,
}: {
  segundos: number;
  onFim?: () => void;
  pausado?: boolean;
  tamanho?: "sm" | "md" | "lg";
  controles?: boolean;
  className?: string;
}) {
  const [restanteMs, setRestanteMs] = useState(segundos * 1000);
  const [pausaManual, setPausaManual] = useState(false);
  const parado = pausado || pausaManual;
  const restante = Math.ceil(restanteMs / 1000);

  useEffect(() => {
    if (parado) return;
    let ultimo = performance.now();
    const id = window.setInterval(() => {
      const agora = performance.now();
      const dt = agora - ultimo;
      ultimo = agora;
      setRestanteMs((r) => (r <= 0 ? 0 : Math.max(0, r - dt)));
    }, 100);
    return () => window.clearInterval(id);
  }, [parado]);

  const aoMudarSegundo = useEffectEvent((s: number) => {
    if (s <= 0) {
      som.fimDoTempo();
      onFim?.();
    } else if (s <= 3) {
      som.tique();
    }
  });

  useEffect(() => {
    if (restante < segundos) aoMudarSegundo(restante);
  }, [restante, segundos]);

  const frac = segundos > 0 ? restanteMs / (segundos * 1000) : 0;
  const urgente = restante <= 5;

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-center gap-3">
        <span
          role="timer"
          aria-live="off"
          className={cn(
            "font-display font-bold tabular-nums transition-colors",
            tamanho === "sm" && "text-2xl",
            tamanho === "md" && "text-4xl",
            tamanho === "lg" && "text-7xl",
            urgente ? "text-nao" : "text-pipoca",
            urgente && restante > 0 && !parado && "animate-pulsar",
          )}
        >
          ⏱ {formatarTempo(restanteMs / 1000)}
        </span>
        {controles && restante > 0 && (
          <button
            type="button"
            onClick={() => setPausaManual((p) => !p)}
            className="flex h-11 min-w-11 items-center justify-center rounded-xl border border-borda bg-painel-2 px-3 text-lg"
            aria-label={pausaManual ? "Continuar timer" : "Pausar timer"}
          >
            {pausaManual ? "▶️" : "⏸"}
          </button>
        )}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-painel-2">
        <div
          className={cn("h-full rounded-full transition-[width] duration-100 ease-linear", urgente ? "bg-nao" : "bg-gradient-to-r from-pipoca to-laranja")}
          style={{ width: `${frac * 100}%` }}
        />
      </div>
    </div>
  );
}
