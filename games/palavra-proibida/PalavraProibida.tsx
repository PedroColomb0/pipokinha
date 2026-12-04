"use client";

import { useState } from "react";
import { useJogo } from "@/components/jogo/contexto";
import { cartas } from "@/data/palavraProibida";
import { doNivel } from "@/data/tipos";
import { Baralho } from "@/lib/util";
import { equipesDeTimes } from "../comum/equipes";
import { TurnosCronometrados } from "../comum/TurnosCronometrados";

export default function PalavraProibida() {
  const { times, config } = useJogo();
  const [baralho] = useState(() => new Baralho(doNivel(cartas, config.nivel)));
  return (
    <TurnosCronometrados
      equipes={equipesDeTimes(times)}
      comprar={() => baralho.comprar()}
      rotulo={(c) => c.palavra}
      modo="performer"
      verbo="descreve"
      buzina
      renderItem={(c) => (
        <div className="overflow-hidden rounded-3xl border-2 border-borda bg-painel text-center">
          <div className="bg-gradient-to-r from-pipoca to-laranja p-5">
            <p className="break-words font-display text-4xl font-bold text-fundo">{c.palavra}</p>
          </div>
          <ul className="space-y-1 p-4">
            {c.proibidas.map((p) => (
              <li key={p} className="font-display text-xl font-semibold text-nao">
                🚫 {p}
              </li>
            ))}
          </ul>
        </div>
      )}
    />
  );
}
