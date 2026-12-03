"use client";

import { useState } from "react";
import { lerExtra, useJogo } from "@/components/jogo/contexto";
import { Botao } from "@/components/ui";
import { frases } from "@/data/euNunca";
import { doNivel } from "@/data/tipos";
import { som } from "@/lib/som";
import { Baralho, cn } from "@/lib/util";
import { CabecalhoRodada, Destaque, GradeJogadores } from "../comum/partes";

export default function EuNunca() {
  const { jogadores, config, finalizar } = useJogo();
  const vidasIniciais = lerExtra(config, "vidas", 5);
  const modoGole = lerExtra(config, "gole", false);
  const [inicio] = useState(() => {
    const b = new Baralho(doNivel(frases, config.nivel));
    return { b, primeira: b.comprar() };
  });
  const [frase, setFrase] = useState(inicio.primeira);
  const [rodada, setRodada] = useState(0);
  const [vidas, setVidas] = useState<Record<string, number>>(() =>
    Object.fromEntries(jogadores.map((j) => [j.id, vidasIniciais])),
  );
  const [jaFez, setJaFez] = useState<Record<string, number>>({});
  const [marcados, setMarcados] = useState<string[]>([]);
  const [revelado, setRevelado] = useState(false);

  const vivos = jogadores.filter((j) => vidas[j.id] > 0);
  const acabou = rodada + 1 >= config.rodadas || vivos.length <= 1;

  function encerrar() {
    const max = Math.max(...jogadores.map((j) => vidas[j.id]));
    const pontos: Record<string, number> = {};
    if (max > 0) for (const j of jogadores) if (vidas[j.id] === max) pontos[j.id] = 2;
    const recordista = [...jogadores].sort((a, b) => (jaFez[b.id] ?? 0) - (jaFez[a.id] ?? 0))[0];
    const detalhes = [`Quem terminou com mais vidas ganhou +2.`];
    if (recordista && (jaFez[recordista.id] ?? 0) > 0)
      detalhes.push(`🏅 Mais rodado(a) da noite: ${recordista.nome} (${jaFez[recordista.id]} confissões)`);
    finalizar({ pontos, detalhes });
  }

  return (
    <div>
      <CabecalhoRodada
        atual={rodada + 1}
        total={config.rodadas}
        extra={<span>{vivos.length} ainda com vida</span>}
      />
      <Destaque>
        <span className="block text-base font-semibold uppercase tracking-widest text-apagado">Eu nunca…</span>
        <span className="mt-1 block">{frase}</span>
      </Destaque>

      {!revelado ? (
        <>
          <p className="my-4 text-center text-apagado">Quem JÁ fez, toca no próprio nome. Sem mentir! 😇</p>
          <GradeJogadores
            jogadores={jogadores}
            selecionados={marcados}
            onToggle={(id) => {
              som.clique();
              setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
            }}
            marca={(j) => (vidas[j.id] > 0 ? "❤️".repeat(Math.min(vidas[j.id], 10)) : "💀 sem vidas")}
          />
          <Botao
            tamanho="xl"
            largo
            className="sticky bottom-3 mt-5"
            onClick={() => {
              setVidas((v) => {
                const nv = { ...v };
                for (const id of marcados) nv[id] = Math.max(0, nv[id] - 1);
                return nv;
              });
              setJaFez((f) => {
                const nf = { ...f };
                for (const id of marcados) nf[id] = (nf[id] ?? 0) + 1;
                return nf;
              });
              if (marcados.length) som.erro();
              setRevelado(true);
            }}
          >
            Revelar 👀
          </Botao>
        </>
      ) : (
        <div className="mt-5 animate-surgir text-center">
          <p className="animate-pular font-display text-6xl font-bold text-pipoca">
            {marcados.length}
            <span className="text-2xl text-apagado"> de {jogadores.length}</span>
          </p>
          <p className="mt-1 text-lg">{marcados.length === 0 ? "Que grupo santo 😇" : marcados.length === jogadores.length ? "TODO MUNDO! Que vergonha 🤣" : "já fizeram isso"}</p>
          {marcados.length > 0 && (
            <p className="mt-2 text-apagado">
              {jogadores
                .filter((j) => marcados.includes(j.id))
                .map((j) => j.nome)
                .join(", ")}{" "}
              perde{marcados.length > 1 ? "m" : ""} uma vida 💔
            </p>
          )}
          {modoGole && marcados.length > 0 && (
            <p className="mt-3 rounded-2xl bg-painel p-3">🍺 Quem já fez, toma um gole (ou água 💧, sem exagero).</p>
          )}
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {jogadores.map((j) => (
              <span
                key={j.id}
                className={cn("rounded-full bg-painel px-3 py-1 text-sm", vidas[j.id] === 0 && "opacity-50 line-through")}
              >
                {j.nome} {vidas[j.id] > 0 ? `❤️${vidas[j.id]}` : "💀"}
              </span>
            ))}
          </div>
          <Botao
            tamanho="xl"
            largo
            className="mt-6"
            onClick={() => {
              if (acabou) return encerrar();
              setRodada((r) => r + 1);
              setFrase(inicio.b.comprar());
              setMarcados([]);
              setRevelado(false);
            }}
          >
            {acabou ? "Ver resultado final 🏁" : "Próxima frase ➡️"}
          </Botao>
        </div>
      )}
    </div>
  );
}
