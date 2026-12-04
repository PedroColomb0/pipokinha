"use client";

import { useState } from "react";
import { useJogo } from "@/components/jogo/contexto";
import { Roleta } from "@/components/jogo/Roleta";
import { TelaPasseOCelular } from "@/components/jogo/TelaPasseOCelular";
import { Botao } from "@/components/ui";
import { itens } from "@/data/roleta";
import { doNivel, type ItemRoleta } from "@/data/tipos";
import { som } from "@/lib/som";
import { Baralho, cn } from "@/lib/util";
import { CabecalhoRodada } from "../comum/partes";

const FATIAS = 10;
const CORES_CASTIGO = ["#ef4444", "#dc2626", "#f97316", "#e11d48", "#c2410c"];
const CORES_PREMIO = ["#22c55e", "#16a34a", "#14b8a6", "#0ea5e9", "#84cc16"];

export default function RoletaPipokinha() {
  const { jogadores, config, finalizar } = useJogo();
  const [inicio] = useState(() => {
    const b = new Baralho(doNivel(itens, config.nivel));
    return { b, roda: b.comprarVarios(FATIAS) };
  });
  const [roda, setRoda] = useState<ItemRoleta[]>(inicio.roda);
  const [rodada, setRodada] = useState(0);
  const [resultado, setResultado] = useState<number | null>(null);
  const [pontos, setPontos] = useState<Record<string, number>>({});

  const jogador = jogadores[rodada % jogadores.length];
  const ultima = rodada + 1 >= config.rodadas;
  const item = resultado !== null ? roda[resultado] : null;

  const fatias = roda.map((it, i) => ({
    rotulo: `${it.tipo === "premio" ? "🎁" : "😈"} ${i + 1}`,
    cor: (it.tipo === "premio" ? CORES_PREMIO : CORES_CASTIGO)[i % 5],
  }));

  return (
    <div>
      <CabecalhoRodada atual={rodada + 1} total={config.rodadas} />
      <TelaPasseOCelular key={"vez" + rodada} jogador={jogador} aviso="Sua vez de girar. Coragem!" textoBotao="Sou eu, bora girar">
        {item === null ? (
          <Roleta
            fatias={fatias}
            onResultado={(i) => {
              const it = roda[i];
              if (it.pontos) setPontos((p) => ({ ...p, [jogador.id]: (p[jogador.id] ?? 0) + (it.pontos ?? 0) }));
              if (it.tipo === "premio") som.vitoria();
              else som.erro();
              setResultado(i);
            }}
          />
        ) : (
          <div className="text-center">
            <p className="animate-explodir text-8xl">{item.tipo === "premio" ? "🎁" : "😈"}</p>
            <p className={cn("mt-2 font-display text-xl font-bold uppercase tracking-widest", item.tipo === "premio" ? "text-sim" : "text-nao")}>
              {item.tipo === "premio" ? "Prêmio!" : "Castigo!"}
            </p>
            <p className="mt-4 animate-surgir rounded-3xl border-2 border-pipoca/40 bg-painel p-6 font-display text-3xl font-bold leading-snug">
              {item.texto}
            </p>
            {!!item.pontos && (
              <p className={cn("mt-3 text-lg font-semibold", item.pontos > 0 ? "text-sim" : "text-nao")}>
                {jogador.nome} {item.pontos > 0 ? `ganha +${item.pontos}` : `perde ${item.pontos}`} no placar
              </p>
            )}
            <Botao
              tamanho="xl"
              largo
              className="mt-6"
              onClick={() => {
                if (ultima) return finalizar({ pontos, manchete: "A roleta parou!" });
                // troca a fatia que saiu por uma nova
                setRoda((r) => r.map((x, i) => (i === resultado ? inicio.b.comprar() : x)));
                setResultado(null);
                setRodada((n) => n + 1);
              }}
            >
              {ultima ? "Ver resultado final 🏁" : "Cumprido! Próximo ➡️"}
            </Botao>
          </div>
        )}
      </TelaPasseOCelular>
    </div>
  );
}
