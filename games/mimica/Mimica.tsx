"use client";

import { useState } from "react";
import { useJogo } from "@/components/jogo/contexto";
import { palavras } from "@/data/mimica";
import { doNivel } from "@/data/tipos";
import { Baralho } from "@/lib/util";
import { equipesDeTimes } from "../comum/equipes";
import { TurnosCronometrados } from "../comum/TurnosCronometrados";

export default function Mimica() {
  const { times, config } = useJogo();
  const [baralho] = useState(() => new Baralho(doNivel(palavras, config.nivel)));
  return (
    <TurnosCronometrados
      equipes={equipesDeTimes(times)}
      comprar={() => baralho.comprar()}
      rotulo={(p) => p}
      modo="performer"
      verbo="faz a mímica"
      renderItem={(p) => (
        <div className="rounded-3xl border-2 border-pipoca/50 bg-painel p-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-apagado">Faça a mímica de</p>
          <p className="mt-2 break-words font-display text-4xl font-bold text-pipoca sm:text-5xl">{p}</p>
          <p className="mt-3 text-sm text-apagado">🤐 Sem falar, sem apontar pra objetos!</p>
        </div>
      )}
    />
  );
}
