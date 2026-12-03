"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Avatar, Botao, Pagina } from "@/components/ui";
import { buscarInfo } from "@/games/catalogo";
import type { ConfigJogo, JogoInfo, ResultadoJogo } from "@/games/tipos";
import { acoes, lerEstado, useHidratado, useJogadores, type Jogador } from "@/lib/store";
import { som } from "@/lib/som";
import { cn } from "@/lib/util";
import { ContextoJogo, distribuirTimes, montarTimes, type ContextoJogoValor } from "./contexto";
import { TelaConfig } from "./TelaConfig";

type Fase = "intro" | "config" | "jogando" | "resultado";

function configInicial(info: JogoInfo, todos: Jogador[], salvo?: ConfigJogo): ConfigJogo {
  const e = info.configs;
  const ids = todos.map((j) => j.id);
  const extrasPadrao: ConfigJogo["extras"] = {};
  for (const x of e.extras ?? []) extrasPadrao[x.chave] = x.padrao;

  const participantesSalvos = salvo?.participantes.filter((id) => ids.includes(id)) ?? [];
  const participantes = (participantesSalvos.length >= info.minJogadores ? participantesSalvos : ids).slice(0, info.maxJogadores);

  const clamp = (v: number | undefined, min: number, max: number, padrao: number) =>
    typeof v === "number" && v >= min && v <= max ? v : padrao;

  const modoTimes = e.times === "obrigatorio" ? true : e.times === "opcional" ? !!salvo?.modoTimes : false;
  const numTimes = clamp(salvo?.numTimes, 2, 4, 2);
  let times = salvo?.times ?? [];
  const cobre =
    times.length === numTimes &&
    times.flat().length === participantes.length &&
    participantes.every((id) => times.some((t) => t.includes(id)));
  if (modoTimes && !cobre) times = distribuirTimes(participantes, numTimes);

  return {
    participantes,
    rodadas: e.rodadas ? clamp(salvo?.rodadas, e.rodadas.min, e.rodadas.max, e.rodadas.padrao) : 1,
    tempo: e.tempo && salvo && e.tempo.opcoes.includes(salvo.tempo) ? salvo.tempo : (e.tempo?.padrao ?? 60),
    nivel: salvo?.nivel ?? "medio",
    modoTimes,
    numTimes,
    times,
    extras: { ...extrasPadrao, ...(salvo?.extras ?? {}) },
  };
}

function TelaResultado({
  resultado,
  jogadores,
  onDeNovo,
  onConfig,
}: {
  resultado: ResultadoJogo;
  jogadores: Jogador[];
  onDeNovo: () => void;
  onConfig: () => void;
}) {
  const ranking = [...jogadores]
    .map((j) => ({ j, p: resultado.pontos[j.id] ?? 0 }))
    .sort((a, b) => b.p - a.p);
  const topo = ranking[0]?.p ?? 0;
  const vencedores = topo > 0 ? ranking.filter((r) => r.p === topo) : [];

  return (
    <div className="animate-surgir text-center">
      <p className="animate-explodir text-7xl" aria-hidden>
        🏆
      </p>
      <h2 className="mt-3 font-display text-3xl font-bold">
        {resultado.manchete ??
          (vencedores.length === 1
            ? `${vencedores[0].j.nome} mandou bem!`
            : vencedores.length > 1
              ? "Deu empate no topo!"
              : "Fim de jogo!")}
      </h2>
      {resultado.detalhes?.map((d, i) => (
        <p key={i} className="mt-1 text-apagado">
          {d}
        </p>
      ))}

      <ol className="mt-6 space-y-2 text-left">
        {ranking.map(({ j, p }, i) => (
          <li
            key={j.id}
            className={cn(
              "flex min-h-14 animate-surgir items-center gap-3 rounded-2xl border bg-painel px-3",
              p === topo && p > 0 ? "border-pipoca/70" : "border-borda",
            )}
            style={{ animationDelay: `${150 + i * 60}ms` }}
          >
            <Avatar jogador={j} tamanho={36} />
            <span className="min-w-0 flex-1 truncate font-semibold">{j.nome}</span>
            <span
              className={cn(
                "font-display text-xl font-bold tabular-nums",
                p > 0 ? "text-sim" : p < 0 ? "text-nao" : "text-apagado",
              )}
            >
              {p > 0 ? `+${p}` : p}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-apagado">Os pontos já foram pro placar geral ✅</p>

      <div className="mt-6 grid gap-2">
        <Botao tamanho="xl" largo onClick={onDeNovo}>
          🔁 Jogar de novo
        </Botao>
        <div className="grid grid-cols-3 gap-2">
          <Botao variante="secundario" onClick={onConfig}>
            ⚙️ Ajustar
          </Botao>
          <Link
            href="/placar"
            className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-borda bg-painel-2 font-display font-semibold"
          >
            🏆 Placar
          </Link>
          <Link
            href="/jogos"
            className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-borda bg-painel-2 font-display font-semibold"
          >
            🎲 Jogos
          </Link>
        </div>
      </div>
    </div>
  );
}

export function GameShell({ id, children }: { id: string; children: ReactNode }) {
  const info = buscarInfo(id)!;
  const todos = useJogadores();
  const hidratado = useHidratado();
  const [fase, setFase] = useState<Fase>("intro");
  const [config, setConfig] = useState<ConfigJogo | null>(null);
  const [partida, setPartida] = useState(0);
  const [resultado, setResultado] = useState<ResultadoJogo | null>(null);
  const [confirmandoSaida, setConfirmandoSaida] = useState(false);
  const [inicialConfig, setInicialConfig] = useState<ConfigJogo | null>(null);

  const ctx = useMemo<ContextoJogoValor | null>(() => {
    if (!config) return null;
    const porId = new Map(todos.map((j) => [j.id, j]));
    const jogadores = config.participantes.map((p) => porId.get(p)).filter((j): j is Jogador => !!j);
    return {
      info,
      jogadores,
      config,
      times: montarTimes(config, jogadores),
      finalizar: (r) => {
        acoes.somarPontos(r.pontos);
        som.vitoria();
        setResultado(r);
        setFase("resultado");
        window.scrollTo({ top: 0 });
      },
    };
    // os jogadores da partida ficam congelados quando ela começa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, partida, info]);

  function abrirConfig() {
    som.destravar();
    setInicialConfig(configInicial(info, lerEstado().jogadores, lerEstado().configs[info.id]));
    setFase("config");
    window.scrollTo({ top: 0 });
  }

  function comecar(c: ConfigJogo) {
    acoes.salvarConfig(info.id, c);
    setConfig(c);
    setPartida((p) => p + 1);
    setConfirmandoSaida(false);
    setFase("jogando");
    window.scrollTo({ top: 0 });
  }

  const poucos = hidratado && todos.length < info.minJogadores;

  return (
    <Pagina>
      {fase === "intro" && (
        <div className="animate-surgir">
          <div className="text-center">
            <p className="animate-pular text-8xl" aria-hidden>
              {info.emoji}
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold">{info.nome}</h1>
            <p className="mt-2 text-lg text-apagado">{info.descricao}</p>
          </div>
          <div className="mt-6 rounded-2xl border border-borda bg-painel p-5">
            <h2 className="font-display text-lg font-semibold text-pipoca">Como joga</h2>
            <ol className="mt-2 space-y-2">
              {info.regras.map((r, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pipoca/20 text-sm font-bold text-pipoca">
                    {i + 1}
                  </span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-apagado">
              👥 {info.minJogadores} a {info.maxJogadores} jogadores
            </p>
          </div>
          {poucos ? (
            <div className="mt-6 rounded-2xl border border-dashed border-laranja/60 bg-laranja/10 p-4 text-center">
              <p className="font-semibold">
                Precisa de pelo menos {info.minJogadores} jogadores cadastrados (tem {todos.length}).
              </p>
              <Link
                href="/jogadores"
                className="mt-3 inline-flex min-h-12 items-center rounded-xl bg-laranja px-5 font-display font-semibold text-fundo"
              >
                Cadastrar jogadores
              </Link>
            </div>
          ) : (
            <Botao tamanho="xl" largo className="mt-6" onClick={abrirConfig} disabled={!hidratado}>
              Configurar partida ⚙️
            </Botao>
          )}
        </div>
      )}

      {fase === "config" && inicialConfig && (
        <>
          <h1 className="mb-4 font-display text-2xl font-bold">
            {info.emoji} {info.nome} · configuração
          </h1>
          <TelaConfig info={info} todos={todos} inicial={inicialConfig} onComecar={comecar} onVoltar={() => setFase("intro")} />
        </>
      )}

      {fase === "jogando" && ctx && (
        <>
          <div className="mb-4 flex items-center justify-between gap-2">
            <p className="truncate font-display text-lg font-semibold text-apagado">
              {info.emoji} {info.nome}
            </p>
            {confirmandoSaida ? (
              <span className="flex shrink-0 items-center gap-1">
                <span className="text-sm text-apagado">Sair sem pontuar?</span>
                <Botao tamanho="md" variante="perigo" onClick={() => setFase("intro")}>
                  Sair
                </Botao>
                <Botao tamanho="md" variante="fantasma" onClick={() => setConfirmandoSaida(false)}>
                  Não
                </Botao>
              </span>
            ) : (
              <Botao tamanho="md" variante="fantasma" onClick={() => setConfirmandoSaida(true)}>
                ✕ Sair
              </Botao>
            )}
          </div>
          <ContextoJogo.Provider value={ctx}>
            <div key={partida}>{children}</div>
          </ContextoJogo.Provider>
        </>
      )}

      {fase === "resultado" && resultado && ctx && (
        <TelaResultado
          resultado={resultado}
          jogadores={ctx.jogadores}
          onDeNovo={() => config && comecar(config)}
          onConfig={abrirConfig}
        />
      )}
    </Pagina>
  );
}
