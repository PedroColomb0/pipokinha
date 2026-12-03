"use client";

import { useEffect, useRef, useState } from "react";
import { Botao } from "@/components/ui";
import { som, vibrar } from "@/lib/som";
import { cn } from "@/lib/util";

export interface FatiaRoleta {
  rotulo: string;
  cor: string;
}

const CORES_PADRAO = ["#ff8a1f", "#ffc23d", "#ef4444", "#a855f7", "#3b82f6", "#22c55e", "#ec4899", "#14b8a6"];

/**
 * Roleta animada. O resultado é sorteado no clique e a roda gira até ele.
 * `onResultado` recebe o índice da fatia sorteada.
 */
export function Roleta({
  fatias,
  onResultado,
  textoBotao = "Girar! 🎡",
  desabilitada,
  duracaoMs = 4200,
}: {
  fatias: FatiaRoleta[];
  onResultado: (indice: number) => void;
  textoBotao?: string;
  desabilitada?: boolean;
  duracaoMs?: number;
}) {
  const [rotacao, setRotacao] = useState(0);
  const [girando, setGirando] = useState(false);
  const timeouts = useRef<number[]>([]);

  useEffect(() => {
    const lista = timeouts.current;
    return () => lista.forEach((t) => window.clearTimeout(t));
  }, []);

  const n = fatias.length;
  const angulo = 360 / n;
  const gradiente = fatias
    .map((f, i) => `${f.cor || CORES_PADRAO[i % CORES_PADRAO.length]} ${i * angulo}deg ${(i + 1) * angulo}deg`)
    .join(", ");
  const fonte = n > 14 ? 10 : n > 10 ? 12 : n > 6 ? 14 : 16;

  function girar() {
    if (girando || n === 0) return;
    som.destravar();
    const alvo = Math.floor(Math.random() * n);
    // O ponteiro fica no topo (0°). A fatia i ocupa [i*a, (i+1)*a] no sentido horário.
    const meio = alvo * angulo + angulo / 2;
    const folga = (Math.random() - 0.5) * angulo * 0.6;
    const atual = ((rotacao % 360) + 360) % 360;
    const destino = (360 - meio - folga - atual + 720) % 360;
    setRotacao(rotacao + 360 * 5 + destino);
    setGirando(true);

    // tique-taque desacelerando
    let t = 0;
    let passo = 60;
    while (t < duracaoMs - 300) {
      timeouts.current.push(window.setTimeout(() => som.tique(), t));
      t += passo;
      passo *= 1.09;
    }
    timeouts.current.push(
      window.setTimeout(() => {
        setGirando(false);
        vibrar(80);
        som.acerto();
        onResultado(alvo);
      }, duracaoMs + 100),
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative aspect-square w-full max-w-[min(85vw,22rem)]">
        <div
          aria-hidden
          className="absolute -top-1 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[14px] border-t-[26px] border-x-transparent border-t-texto drop-shadow-lg"
        />
        <div
          className="h-full w-full rounded-full border-4 border-texto/90 shadow-2xl shadow-black/60"
          style={{
            background: `conic-gradient(${gradiente})`,
            transform: `rotate(${rotacao}deg)`,
            transition: girando ? `transform ${duracaoMs}ms cubic-bezier(0.15, 0.75, 0.1, 1)` : "none",
          }}
        >
          {fatias.map((f, i) => (
            <div
              key={i}
              className="absolute inset-0 flex justify-center"
              style={{ transform: `rotate(${i * angulo + angulo / 2}deg)` }}
            >
              <span
                className="mt-[6%] max-h-[40%] overflow-hidden text-ellipsis whitespace-nowrap font-display font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.8)] [writing-mode:vertical-rl]"
                style={{ fontSize: fonte }}
              >
                {f.rotulo}
              </span>
            </div>
          ))}
        </div>
        <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-texto/90 bg-fundo text-2xl">
          🍿
        </div>
      </div>
      <Botao
        tamanho="xl"
        className={cn("mt-6 w-full max-w-sm", girando && "animate-pulsar")}
        onClick={girar}
        disabled={girando || desabilitada}
      >
        {girando ? "Girando…" : textoBotao}
      </Botao>
    </div>
  );
}

/**
 * Sorteio estilo caça-níquel: os itens passam rápido e vão desacelerando até parar.
 */
export function Sorteio({
  itens,
  onResultado,
  textoBotao = "Sortear 🎲",
  render,
}: {
  itens: string[];
  onResultado: (indice: number) => void;
  textoBotao?: string;
  render?: (item: string, parado: boolean) => React.ReactNode;
}) {
  const [atual, setAtual] = useState<number | null>(null);
  const [girando, setGirando] = useState(false);
  const timeouts = useRef<number[]>([]);

  useEffect(() => {
    const lista = timeouts.current;
    return () => lista.forEach((t) => window.clearTimeout(t));
  }, []);

  function sortear() {
    if (girando || itens.length === 0) return;
    som.destravar();
    setGirando(true);
    const alvo = Math.floor(Math.random() * itens.length);
    let t = 0;
    let passo = 50;
    let i = Math.floor(Math.random() * itens.length);
    while (passo < 380) {
      const mostrar = i % itens.length;
      timeouts.current.push(
        window.setTimeout(() => {
          setAtual(mostrar);
          som.tique();
        }, t),
      );
      i++;
      t += passo;
      passo *= 1.13;
    }
    timeouts.current.push(
      window.setTimeout(() => {
        setAtual(alvo);
        setGirando(false);
        som.acerto();
        vibrar(80);
        onResultado(alvo);
      }, t),
    );
  }

  const parado = !girando && atual !== null;

  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          "flex min-h-36 w-full items-center justify-center rounded-3xl border-2 bg-painel px-4 py-6 text-center",
          parado ? "border-pipoca" : "border-borda",
        )}
      >
        {atual === null ? (
          <span className="font-display text-5xl text-apagado">?</span>
        ) : render ? (
          render(itens[atual], parado)
        ) : (
          <span key={parado ? "fim" : atual} className={cn("break-words font-display text-4xl font-bold", parado && "animate-pular text-pipoca")}>
            {itens[atual]}
          </span>
        )}
      </div>
      {!parado && (
        <Botao tamanho="xl" className="mt-5 w-full max-w-sm" onClick={sortear} disabled={girando}>
          {girando ? "Sorteando…" : textoBotao}
        </Botao>
      )}
    </div>
  );
}
