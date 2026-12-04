"use client";

import { useState } from "react";
import { useJogo } from "@/components/jogo/contexto";
import { TelaPasseOCelular } from "@/components/jogo/TelaPasseOCelular";
import { Votacao } from "@/components/jogo/Votacao";
import { Avatar, Botao } from "@/components/ui";
import { som } from "@/lib/som";
import { cn, embaralhar, somarPontos } from "@/lib/util";
import { CabecalhoRodada } from "../comum/partes";

interface Frase {
  id: string;
  texto: string;
  mentira: boolean;
}

type Fase =
  | { tipo: "escrevendo" }
  | { tipo: "votando"; frases: Frase[] }
  | { tipo: "revelando"; frases: Frase[]; votos: Record<string, string> };

function Formulario({ onPronto }: { onPronto: (frases: Frase[]) => void }) {
  const [textos, setTextos] = useState(["", "", ""]);
  const [mentira, setMentira] = useState<number | null>(null);
  const pronto = textos.every((t) => t.trim().length > 2) && mentira !== null;
  return (
    <div>
      <p className="mb-3 text-center text-apagado">Escreva 3 frases sobre você. Duas verdades e uma mentira. Depois marque a mentira.</p>
      <div className="space-y-3">
        {textos.map((t, i) => (
          <div key={i} className={cn("rounded-2xl border-2 bg-painel p-3", mentira === i ? "border-nao" : "border-borda")}>
            <textarea
              value={t}
              onChange={(e) => setTextos((xs) => xs.map((x, k) => (k === i ? e.target.value : x)))}
              placeholder={`Frase ${i + 1}`}
              maxLength={140}
              rows={2}
              className="w-full resize-none bg-transparent text-lg outline-none placeholder:text-apagado/60"
            />
            <button
              type="button"
              onClick={() => setMentira(i)}
              aria-pressed={mentira === i}
              className={cn("mt-1 min-h-10 rounded-full px-3 text-sm font-semibold", mentira === i ? "bg-nao text-white" : "bg-painel-2 text-apagado")}
            >
              {mentira === i ? "🤥 Essa é a mentira" : "Marcar como mentira"}
            </button>
          </div>
        ))}
      </div>
      <Botao
        tamanho="xl"
        largo
        className="mt-5"
        disabled={!pronto}
        onClick={() =>
          onPronto(embaralhar(textos.map((texto, i) => ({ id: String(i), texto: texto.trim(), mentira: i === mentira }))))
        }
      >
        Pronto, esconder 🙈
      </Botao>
    </div>
  );
}

export default function DuasVerdades() {
  const { jogadores, config, finalizar } = useJogo();
  const total = jogadores.length * config.rodadas;
  const [vez, setVez] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "escrevendo" });
  const [pontos, setPontos] = useState<Record<string, number>>({});

  const autor = jogadores[vez % jogadores.length];
  const outros = jogadores.filter((j) => j.id !== autor.id);
  const ultima = vez + 1 >= total;
  const cabecalho = (
    <CabecalhoRodada
      atual={vez + 1}
      total={total}
      extra={
        <span className="flex items-center gap-1.5">
          <Avatar jogador={autor} tamanho={22} /> {autor.nome}
        </span>
      }
    />
  );

  if (fase.tipo === "escrevendo") {
    return (
      <div>
        {cabecalho}
        <TelaPasseOCelular key={"autor" + vez} jogador={autor} aviso="Você vai escrever suas frases. Ninguém pode ver!">
          <Formulario onPronto={(frases) => setFase({ tipo: "votando", frases })} />
        </TelaPasseOCelular>
      </div>
    );
  }

  if (fase.tipo === "votando") {
    return (
      <div>
        {cabecalho}
        <div className="mb-4 rounded-2xl bg-painel p-4">
          <p className="text-sm font-semibold text-apagado">{autor.nome} diz que:</p>
          <ol className="mt-2 space-y-1.5">
            {fase.frases.map((f, i) => (
              <li key={f.id}>
                <b>{i + 1}.</b> {f.texto}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-sm text-apagado">Leiam em voz alta e interroguem {autor.nome} antes de votar 🕵️</p>
        </div>
        <Votacao
          eleitores={outros}
          opcoes={fase.frases.map((f, i) => ({ id: f.id, rotulo: `${i + 1}. ${f.texto}` }))}
          pergunta="Qual é a mentira?"
          onFim={(votos) => {
            const mentira = fase.frases.find((f) => f.mentira)!.id;
            const ganho: Record<string, number> = {};
            let enganados = 0;
            for (const [eleitor, escolha] of Object.entries(votos)) {
              if (escolha === mentira) ganho[eleitor] = 1;
              else enganados++;
            }
            if (enganados) ganho[autor.id] = enganados;
            setPontos((p) => somarPontos(p, ganho));
            som.vitoria();
            setFase({ tipo: "revelando", frases: fase.frases, votos });
          }}
        />
      </div>
    );
  }

  const mentira = fase.frases.find((f) => f.mentira)!;
  const acertaram = outros.filter((j) => fase.votos[j.id] === mentira.id);
  const enganados = outros.length - acertaram.length;
  return (
    <div>
      {cabecalho}
      <ul className="space-y-2">
        {fase.frases.map((f, i) => {
          const quem = outros.filter((j) => fase.votos[j.id] === f.id);
          return (
            <li
              key={f.id}
              className={cn("animate-surgir rounded-2xl border-2 p-4", f.mentira ? "border-nao bg-nao/10" : "border-sim/50 bg-sim/5")}
              style={{ animationDelay: `${i * 200}ms` }}
            >
              <p className="text-sm font-bold">{f.mentira ? "🤥 MENTIRA" : "✅ Verdade"}</p>
              <p className="mt-1 text-lg">{f.texto}</p>
              {quem.length > 0 && <p className="mt-1 text-sm text-apagado">Votaram aqui: {quem.map((j) => j.nome).join(", ")}</p>}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 rounded-2xl bg-painel p-3 text-center">
        {acertaram.length ? `🎯 +1 pra ${acertaram.map((j) => j.nome).join(", ")}. ` : "Ninguém acertou! "}
        {enganados > 0 && `${autor.nome} enganou ${enganados} e ganha +${enganados} 😈`}
      </p>
      <Botao
        tamanho="xl"
        largo
        className="mt-6"
        onClick={() => {
          if (ultima) return finalizar({ pontos });
          setVez((v) => v + 1);
          setFase({ tipo: "escrevendo" });
        }}
      >
        {ultima ? "Ver resultado final 🏁" : "Próximo mentiroso ➡️"}
      </Botao>
    </div>
  );
}
