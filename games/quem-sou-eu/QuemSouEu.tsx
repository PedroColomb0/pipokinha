"use client";

import { useState } from "react";
import { useJogo } from "@/components/jogo/contexto";
import { personagens } from "@/data/quemSouEu";
import { doNivel } from "@/data/tipos";
import { Baralho } from "@/lib/util";
import { equipesIndividuais } from "../comum/equipes";
import { TurnosCronometrados } from "../comum/TurnosCronometrados";

export default function QuemSouEu() {
  const { jogadores, config } = useJogo();
  const [baralho] = useState(() => new Baralho(doNivel(personagens, config.nivel)));
  return (
    <TurnosCronometrados
      equipes={equipesIndividuais(jogadores)}
      comprar={() => baralho.comprar()}
      rotulo={(p) => p.nome}
      modo="testa"
      verbo="adivinha (celular na testa)"
      renderItem={(p) => (
        <div>
          <p className="text-lg font-semibold uppercase tracking-widest text-apagado">{p.tipo}</p>
          <p className="mt-2 break-words font-display text-[clamp(2.5rem,12vw,6rem)] font-bold leading-none text-pipoca">
            {p.nome}
          </p>
        </div>
      )}
    />
  );
}
