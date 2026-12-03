"use client";

import { useState } from "react";
import { lerExtra, useJogo } from "@/components/jogo/contexto";
import { TelaPasseOCelular } from "@/components/jogo/TelaPasseOCelular";
import { Timer } from "@/components/jogo/Timer";
import { Votacao } from "@/components/jogo/Votacao";
import { Avatar, Botao } from "@/components/ui";
import { itens } from "@/data/impostor";
import { doNivel, type ItemImpostor } from "@/data/tipos";
import type { Jogador } from "@/lib/store";
import { som } from "@/lib/som";
import { Baralho, cn, embaralhar, maisVotados, somarPontos, sortear } from "@/lib/util";
import { CabecalhoRodada } from "../comum/partes";

interface Partida {
  item: ItemImpostor;
  impostores: string[];
  comeca: Jogador;
  opcoesPalpite: string[];
}

type Fase =
  | { tipo: "revelando"; indice: number }
  | { tipo: "discussao" }
  | { tipo: "votacao" }
  | { tipo: "apuracao"; maisVotado: string | null }
  | { tipo: "palpite"; impostor: string }
  | { tipo: "fim"; impostorVenceu: boolean; motivo: string };

function montarPartida(baralho: Baralho<ItemImpostor>, pool: ItemImpostor[], jogadores: Jogador[], qtd: number): Partida {
  const item = baralho.comprar();
  const k = Math.max(1, Math.min(qtd, Math.floor((jogadores.length - 1) / 2)));
  const impostores = embaralhar(jogadores).slice(0, k).map((j) => j.id);
  const mesmaCategoria = pool.filter((i) => i.categoria === item.categoria && i.palavra !== item.palavra);
  const outros = pool.filter((i) => i.categoria !== item.categoria);
  const distratores = [...embaralhar(mesmaCategoria), ...embaralhar(outros)].slice(0, 7).map((i) => i.palavra);
  return {
    item,
    impostores,
    comeca: sortear(jogadores),
    opcoesPalpite: embaralhar([item.palavra, ...distratores]),
  };
}

export default function Impostor() {
  const { jogadores, config, finalizar } = useJogo();
  const qtd = lerExtra(config, "impostores", 1);
  const dica = lerExtra(config, "dica", true);
  const [inicio] = useState(() => {
    const pool = doNivel(itens, config.nivel);
    const baralho = new Baralho(pool);
    return { pool, baralho, partida: montarPartida(baralho, pool, jogadores, qtd) };
  });
  const [partida, setPartida] = useState(inicio.partida);
  const [rodada, setRodada] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "revelando", indice: 0 });
  const [pontos, setPontos] = useState<Record<string, number>>({});
  const [palpite, setPalpite] = useState<string | null>(null);

  const porId = new Map(jogadores.map((j) => [j.id, j]));
  const ehImpostor = (id: string) => partida.impostores.includes(id);
  const ultima = rodada + 1 >= config.rodadas;
  const cabecalho = <CabecalhoRodada atual={rodada + 1} total={config.rodadas} extra={<span>🕵️ {partida.impostores.length} impostor{partida.impostores.length > 1 ? "es" : ""}</span>} />;

  function encerrarRodada(impostorVenceu: boolean, motivo: string) {
    const ganho: Record<string, number> = {};
    for (const j of jogadores) {
      if (impostorVenceu && ehImpostor(j.id)) ganho[j.id] = 2;
      if (!impostorVenceu && !ehImpostor(j.id)) ganho[j.id] = 1;
    }
    setPontos((p) => somarPontos(p, ganho));
    if (impostorVenceu) som.erro();
    else som.vitoria();
    setFase({ tipo: "fim", impostorVenceu, motivo });
  }

  if (fase.tipo === "revelando") {
    const j = jogadores[fase.indice];
    const impostor = ehImpostor(j.id);
    return (
      <div>
        {cabecalho}
        <TelaPasseOCelular key={j.id + rodada} jogador={j} aviso={`${fase.indice + 1} de ${jogadores.length}. Não deixa ninguém ver!`}>
          <div className={cn("rounded-3xl border-2 p-8 text-center", impostor ? "border-nao bg-nao/10" : "border-pipoca bg-pipoca/10")}>
            {impostor ? (
              <>
                <p className="animate-pular text-7xl" aria-hidden>
                  🕵️
                </p>
                <p className="mt-3 font-display text-4xl font-bold text-nao">Você é o IMPOSTOR</p>
                {dica ? (
                  <p className="mt-3 text-lg">
                    Dica: a categoria é <b className="text-pipoca">{partida.item.categoria}</b>
                  </p>
                ) : (
                  <p className="mt-3 text-lg">Sem dica. Se vira 😈</p>
                )}
                <p className="mt-2 text-apagado">Disfarça e tenta descobrir a palavra.</p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold uppercase tracking-widest text-apagado">{partida.item.categoria}</p>
                <p className="mt-2 animate-pular break-words font-display text-5xl font-bold text-pipoca">{partida.item.palavra}</p>
                <p className="mt-4 text-apagado">Decora e não entrega pro impostor!</p>
              </>
            )}
          </div>
          <Botao
            tamanho="xl"
            largo
            className="mt-6"
            onClick={() =>
              setFase(fase.indice + 1 < jogadores.length ? { tipo: "revelando", indice: fase.indice + 1 } : { tipo: "discussao" })
            }
          >
            {fase.indice + 1 < jogadores.length ? "Entendi, esconder e passar 🙈" : "Entendi, bora discutir 🙈"}
          </Botao>
        </TelaPasseOCelular>
      </div>
    );
  }

  if (fase.tipo === "discussao") {
    return (
      <div className="text-center">
        {cabecalho}
        <p className="text-6xl" aria-hidden>
          🗣️
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold">Hora da discussão</h2>
        <p className="mt-2 text-apagado">
          Cada um faz uma pergunta pra outro sobre a palavra. Respostas vagas, mas não demais!
        </p>
        <p className="mt-4 flex items-center justify-center gap-2 text-lg">
          Começa com <Avatar jogador={partida.comeca} tamanho={28} /> <b>{partida.comeca.nome}</b>
        </p>
        <Timer key={"t" + rodada} segundos={config.tempo} tamanho="lg" controles className="mt-6" onFim={() => setFase({ tipo: "votacao" })} />
        <Botao tamanho="xl" largo className="mt-8" onClick={() => setFase({ tipo: "votacao" })}>
          Já sabemos! Votar 🗳️
        </Botao>
      </div>
    );
  }

  if (fase.tipo === "votacao") {
    return (
      <div>
        {cabecalho}
        <Votacao
          eleitores={jogadores}
          opcoes={jogadores.map((j) => ({ id: j.id, rotulo: j.nome, jogador: j }))}
          pergunta="Quem é o impostor?"
          permitirVotoProprio={false}
          textoRevelar="Revelar o mais votado"
          onFim={(v) => {
            const topo = maisVotados(v);
            setFase({ tipo: "apuracao", maisVotado: topo.length === 1 ? topo[0] : null });
          }}
        />
      </div>
    );
  }

  if (fase.tipo === "apuracao") {
    const alvo = fase.maisVotado ? porId.get(fase.maisVotado)! : null;
    const pegou = alvo ? ehImpostor(alvo.id) : false;
    return (
      <div className="text-center">
        {cabecalho}
        {!alvo ? (
          <>
            <p className="text-6xl">🤷</p>
            <h2 className="mt-3 font-display text-3xl font-bold">Deu empate na votação!</h2>
            <p className="mt-2 text-apagado">Ninguém foi acusado… o impostor escapou.</p>
            <Botao tamanho="xl" largo className="mt-8" onClick={() => encerrarRodada(true, "Empate na votação, o impostor escapou.")}>
              Ver quem era 👀
            </Botao>
          </>
        ) : (
          <>
            <p className="text-apagado">O grupo acusou</p>
            <div className="mt-3 flex animate-pular items-center justify-center gap-3">
              <Avatar jogador={alvo} tamanho={64} />
              <span className="font-display text-4xl font-bold" style={{ color: alvo.cor }}>
                {alvo.nome}
              </span>
            </div>
            <p className={cn("mt-6 animate-explodir font-display text-3xl font-bold", pegou ? "text-sim" : "text-nao")}>
              {pegou ? "ERA O IMPOSTOR! 🎯" : "Era inocente! 😬"}
            </p>
            {pegou ? (
              <>
                <p className="mt-2 text-apagado">Mas calma: se adivinhar a palavra, o impostor ainda vence.</p>
                <Botao tamanho="xl" largo className="mt-8" onClick={() => setFase({ tipo: "palpite", impostor: alvo.id })}>
                  Última chance do impostor 🎲
                </Botao>
              </>
            ) : (
              <Botao tamanho="xl" largo className="mt-8" onClick={() => encerrarRodada(true, `${alvo.nome} era inocente. O impostor escapou!`)}>
                Ver quem era 👀
              </Botao>
            )}
          </>
        )}
      </div>
    );
  }

  if (fase.tipo === "palpite") {
    const impostor = porId.get(fase.impostor)!;
    return (
      <div>
        {cabecalho}
        <h2 className="mb-4 text-center font-display text-2xl font-bold">
          {impostor.nome}, qual era a palavra?
        </h2>
        <ul className="grid grid-cols-2 gap-2">
          {partida.opcoesPalpite.map((op) => (
            <li key={op}>
              <button
                type="button"
                onClick={() => setPalpite(op)}
                aria-pressed={palpite === op}
                className={cn(
                  "min-h-16 w-full rounded-2xl border-2 bg-painel p-3 font-semibold transition active:scale-[0.97]",
                  palpite === op ? "border-pipoca bg-pipoca/15" : "border-borda",
                )}
              >
                {op}
              </button>
            </li>
          ))}
        </ul>
        <Botao
          tamanho="xl"
          largo
          className="mt-5"
          disabled={!palpite}
          onClick={() => {
            const acertou = palpite === partida.item.palavra;
            encerrarRodada(
              acertou,
              acertou ? `${impostor.nome} foi pego, mas acertou a palavra! 😱` : `${impostor.nome} foi pego e chutou "${palpite}". Errou!`,
            );
            setPalpite(null);
          }}
        >
          É essa! 🎯
        </Botao>
      </div>
    );
  }

  return (
    <div className="text-center">
      {cabecalho}
      <p className="animate-explodir text-7xl">{fase.impostorVenceu ? "🕵️" : "🎉"}</p>
      <h2 className="mt-3 font-display text-3xl font-bold">
        {fase.impostorVenceu ? "Vitória do impostor!" : "O grupo venceu!"}
      </h2>
      <p className="mt-2 text-apagado">{fase.motivo}</p>
      <div className="mt-5 rounded-2xl bg-painel p-4">
        <p className="text-sm text-apagado">A palavra era</p>
        <p className="font-display text-3xl font-bold text-pipoca">{partida.item.palavra}</p>
        <p className="mt-3 text-sm text-apagado">Impostor{partida.impostores.length > 1 ? "es" : ""}</p>
        <div className="mt-1 flex flex-wrap justify-center gap-3">
          {partida.impostores.map((id) => {
            const j = porId.get(id)!;
            return (
              <span key={id} className="flex items-center gap-2 font-semibold">
                <Avatar jogador={j} tamanho={28} /> {j.nome}
              </span>
            );
          })}
        </div>
        <p className="mt-3 text-sm">{fase.impostorVenceu ? "Impostor ganha +2" : "Cada inocente ganha +1"}</p>
      </div>
      <Botao
        tamanho="xl"
        largo
        className="mt-6"
        onClick={() => {
          if (ultima) return finalizar({ pontos });
          setRodada((r) => r + 1);
          setPartida(montarPartida(inicio.baralho, inicio.pool, jogadores, qtd));
          setFase({ tipo: "revelando", indice: 0 });
        }}
      >
        {ultima ? "Ver resultado final 🏁" : "Próxima rodada ➡️"}
      </Botao>
    </div>
  );
}
