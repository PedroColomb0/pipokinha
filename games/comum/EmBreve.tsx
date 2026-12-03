"use client";

import { Botao } from "@/components/ui";
import { useJogo } from "@/components/jogo/contexto";

export default function EmBreve() {
  const { finalizar } = useJogo();
  return (
    <div className="py-16 text-center">
      <p className="text-6xl" aria-hidden>
        🚧
      </p>
      <p className="mt-4 font-display text-2xl font-bold">Esse jogo tá saindo do forno</p>
      <Botao className="mt-6" onClick={() => finalizar({ pontos: {} })}>
        Voltar
      </Botao>
    </div>
  );
}
