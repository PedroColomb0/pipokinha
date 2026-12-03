"use client";

import { useState, type ReactNode } from "react";
import { Avatar, Botao, Chip } from "@/components/ui";
import { NIVEIS } from "@/data/tipos";
import type { ConfigJogo, EspecExtra, JogoInfo } from "@/games/tipos";
import type { Jogador } from "@/lib/store";
import { cn, formatarTempo } from "@/lib/util";
import { distribuirTimes, MODELOS_TIMES } from "./contexto";

function Secao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-borda bg-painel p-4">
      <h3 className="font-display text-lg font-semibold">{titulo}</h3>
      {descricao && <p className="mt-0.5 text-sm text-apagado">{descricao}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Contador({
  valor,
  min,
  max,
  passo = 1,
  sufixo = "",
  onChange,
}: {
  valor: number;
  min: number;
  max: number;
  passo?: number;
  sufixo?: string;
  onChange: (v: number) => void;
}) {
  const botao = "flex h-12 w-12 items-center justify-center rounded-xl border border-borda bg-painel-2 text-2xl font-bold disabled:opacity-30 active:scale-95";
  return (
    <div className="flex items-center gap-3">
      <button type="button" className={botao} disabled={valor <= min} onClick={() => onChange(Math.max(min, valor - passo))} aria-label="Diminuir">
        −
      </button>
      <span className="min-w-14 text-center font-display text-3xl font-bold tabular-nums text-pipoca">
        {valor}
        {sufixo && <span className="text-lg">{sufixo}</span>}
      </span>
      <button type="button" className={botao} disabled={valor >= max} onClick={() => onChange(Math.min(max, valor + passo))} aria-label="Aumentar">
        +
      </button>
    </div>
  );
}

function Toggle({ ligado, onChange, rotulo }: { ligado: boolean; onChange: (v: boolean) => void; rotulo: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      onClick={() => onChange(!ligado)}
      className={cn("relative h-8 w-14 shrink-0 rounded-full transition", ligado ? "bg-pipoca" : "bg-borda")}
    >
      <span className={cn("absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all", ligado ? "left-7" : "left-1")} />
    </button>
  );
}

function CampoExtra({
  espec,
  valor,
  onChange,
}: {
  espec: EspecExtra;
  valor: ConfigJogo["extras"][string] | undefined;
  onChange: (v: ConfigJogo["extras"][string]) => void;
}) {
  const [novo, setNovo] = useState("");

  if (espec.tipo === "toggle") {
    const ligado = typeof valor === "boolean" ? valor : espec.padrao;
    return (
      <section className="flex items-center justify-between gap-3 rounded-2xl border border-borda bg-painel p-4">
        <div>
          <h3 className="font-display text-lg font-semibold">{espec.rotulo}</h3>
          {espec.descricao && <p className="mt-0.5 text-sm text-apagado">{espec.descricao}</p>}
        </div>
        <Toggle ligado={ligado} onChange={onChange} rotulo={espec.rotulo} />
      </section>
    );
  }

  if (espec.tipo === "numero") {
    const n = typeof valor === "number" ? valor : espec.padrao;
    return (
      <Secao titulo={espec.rotulo} descricao={espec.descricao}>
        <Contador valor={n} min={espec.min} max={espec.max} passo={espec.passo} sufixo={espec.sufixo} onChange={onChange} />
      </Secao>
    );
  }

  const selecionadas = Array.isArray(valor) ? valor : espec.padrao;
  const todas = [...espec.opcoes, ...selecionadas.filter((s) => !espec.opcoes.includes(s))];
  return (
    <Secao titulo={espec.rotulo} descricao={espec.descricao ?? `Escolha pelo menos ${espec.minimo}. Selecionadas: ${selecionadas.length}`}>
      <div className="flex flex-wrap gap-2">
        {todas.map((op) => {
          const ativo = selecionadas.includes(op);
          return (
            <Chip
              key={op}
              ativo={ativo}
              onClick={() => onChange(ativo ? selecionadas.filter((s) => s !== op) : [...selecionadas, op])}
            >
              {op}
            </Chip>
          );
        })}
      </div>
      {espec.permitirNovo && (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const t = novo.trim();
            if (t && !selecionadas.includes(t)) onChange([...selecionadas, t]);
            setNovo("");
          }}
        >
          <input
            value={novo}
            onChange={(e) => setNovo(e.target.value)}
            maxLength={30}
            placeholder="Criar categoria"
            aria-label="Nova categoria"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-borda bg-fundo px-3 outline-none focus:border-pipoca"
          />
          <Botao type="submit" tamanho="md" variante="secundario" disabled={!novo.trim()}>
            + Add
          </Botao>
        </form>
      )}
    </Secao>
  );
}

export function TelaConfig({
  info,
  todos,
  inicial,
  onComecar,
  onVoltar,
}: {
  info: JogoInfo;
  todos: Jogador[];
  inicial: ConfigJogo;
  onComecar: (config: ConfigJogo) => void;
  onVoltar: () => void;
}) {
  const [config, setConfig] = useState<ConfigJogo>(inicial);
  const especs = info.configs;
  const porId = new Map(todos.map((j) => [j.id, j]));
  const n = config.participantes.length;

  function mudar(parcial: Partial<ConfigJogo>) {
    setConfig((c) => ({ ...c, ...parcial }));
  }

  function alternarJogador(id: string) {
    setConfig((c) => {
      const ativo = c.participantes.includes(id);
      const participantes = ativo
        ? c.participantes.filter((p) => p !== id)
        : todos.map((j) => j.id).filter((p) => p === id || c.participantes.includes(p));
      let times = c.times;
      if (c.modoTimes) {
        if (ativo) times = times.map((t) => t.filter((p) => p !== id));
        else {
          const menor = times.reduce((m, t, i) => (t.length < times[m].length ? i : m), 0);
          times = times.map((t, i) => (i === menor ? [...t, id] : t));
        }
      }
      return { ...c, participantes, times };
    });
  }

  const usaTimes = especs.times === "obrigatorio" || (especs.times === "opcional" && config.modoTimes);
  const problemas: string[] = [];
  if (n < info.minJogadores) problemas.push(`Precisa de pelo menos ${info.minJogadores} jogadores`);
  if (n > info.maxJogadores) problemas.push(`Máximo de ${info.maxJogadores} jogadores`);
  if (usaTimes && config.times.some((t) => t.length < 2)) problemas.push("Cada time precisa de pelo menos 2 pessoas");
  for (const e of especs.extras ?? []) {
    if (e.tipo === "multi") {
      const v = config.extras[e.chave];
      if ((Array.isArray(v) ? v.length : e.padrao.length) < e.minimo) problemas.push(`Escolha pelo menos ${e.minimo} em "${e.rotulo}"`);
    }
  }

  return (
    <div className="animate-surgir space-y-3 pb-28">
      <Secao
        titulo={`Quem joga? (${n})`}
        descricao={`De ${info.minJogadores} a ${info.maxJogadores} jogadores. A ordem da roda segue a lista.`}
      >
        {todos.length === 0 ? (
          <p className="text-apagado">Nenhum jogador cadastrado.</p>
        ) : (
          <>
            <div className="mb-3 flex gap-2">
              <Chip onClick={() => mudar({ participantes: todos.map((j) => j.id).slice(0, info.maxJogadores), times: config.modoTimes ? distribuirTimes(todos.map((j) => j.id).slice(0, info.maxJogadores), config.numTimes) : config.times })}>
                Todos
              </Chip>
              <Chip onClick={() => mudar({ participantes: [], times: config.times.map(() => []) })}>Ninguém</Chip>
            </div>
            <div className="flex flex-wrap gap-2">
              {todos.map((j) => {
                const ativo = config.participantes.includes(j.id);
                return (
                  <Chip key={j.id} ativo={ativo} onClick={() => alternarJogador(j.id)} className="pl-1.5">
                    <Avatar jogador={j} tamanho={28} className={cn(!ativo && "opacity-40 grayscale")} />
                    {j.nome}
                  </Chip>
                );
              })}
            </div>
          </>
        )}
      </Secao>

      {especs.times && (
        <Secao
          titulo="Times"
          descricao={especs.times === "obrigatorio" ? "Esse jogo é em times. Toque num nome pra trocar de time." : "Jogar em times? Toque num nome pra trocar de time."}
        >
          {especs.times === "opcional" && (
            <div className="mb-3 flex items-center justify-between">
              <span>Modo times</span>
              <Toggle
                rotulo="Modo times"
                ligado={config.modoTimes}
                onChange={(v) => mudar({ modoTimes: v, times: v ? distribuirTimes(config.participantes, config.numTimes) : config.times })}
              />
            </div>
          )}
          {usaTimes && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                {[2, 3, 4].map((q) => (
                  <Chip key={q} ativo={config.numTimes === q} onClick={() => mudar({ numTimes: q, times: distribuirTimes(config.participantes, q) })}>
                    {q} times
                  </Chip>
                ))}
                <Chip onClick={() => mudar({ times: distribuirTimes(config.participantes, config.numTimes) })}>🔀 Sortear</Chip>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {config.times.map((ids, i) => {
                  const modelo = MODELOS_TIMES[i % MODELOS_TIMES.length];
                  return (
                    <div key={i} className="rounded-xl border-2 p-3" style={{ borderColor: modelo.cor + "66" }}>
                      <p className="font-display font-semibold" style={{ color: modelo.cor }}>
                        {modelo.emoji} {modelo.nome} ({ids.length})
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {ids.map((id) => {
                          const j = porId.get(id);
                          if (!j) return null;
                          return (
                            <button
                              key={id}
                              type="button"
                              title="Mover pro próximo time"
                              onClick={() =>
                                mudar({
                                  times: config.times.map((t, k) =>
                                    k === i ? t.filter((x) => x !== id) : k === (i + 1) % config.times.length ? [...t, id] : t,
                                  ),
                                })
                              }
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-painel-2 py-1 pl-1 pr-3 text-sm font-semibold active:scale-95"
                            >
                              <Avatar jogador={j} tamanho={24} />
                              {j.nome}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </Secao>
      )}

      {especs.rodadas && (
        <Secao titulo={especs.rodadas.rotulo ?? "Rodadas"} descricao={especs.rodadas.descricao}>
          <Contador valor={config.rodadas} min={especs.rodadas.min} max={especs.rodadas.max} onChange={(v) => mudar({ rodadas: v })} />
        </Secao>
      )}

      {especs.tempo && (
        <Secao titulo={especs.tempo.rotulo ?? "Tempo por rodada"}>
          <div className="flex flex-wrap gap-2">
            {especs.tempo.opcoes.map((t) => (
              <Chip key={t} ativo={config.tempo === t} onClick={() => mudar({ tempo: t })}>
                {t >= 60 ? `${formatarTempo(t)} min` : `${t}s`}
              </Chip>
            ))}
          </div>
        </Secao>
      )}

      {especs.nivel && (
        <Secao titulo="Nível do conteúdo">
          <div className="grid grid-cols-3 gap-2">
            {NIVEIS.map((nv) => (
              <button
                key={nv.id}
                type="button"
                onClick={() => mudar({ nivel: nv.id })}
                aria-pressed={config.nivel === nv.id}
                className={cn(
                  "flex min-h-20 flex-col items-center justify-center rounded-xl border-2 p-2 text-center transition active:scale-95",
                  config.nivel === nv.id
                    ? nv.id === "pesado"
                      ? "border-nao bg-nao/15"
                      : "border-pipoca bg-pipoca/15"
                    : "border-borda bg-painel-2",
                )}
              >
                <span className="text-2xl" aria-hidden>
                  {nv.emoji}
                </span>
                <span className="text-sm font-bold leading-tight">{nv.nome}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-apagado">{NIVEIS.find((nv) => nv.id === config.nivel)?.descricao}</p>
        </Secao>
      )}

      {(especs.extras ?? []).map((e) => (
        <CampoExtra
          key={e.chave}
          espec={e}
          valor={config.extras[e.chave]}
          onChange={(v) => setConfig((c) => ({ ...c, extras: { ...c.extras, [e.chave]: v } }))}
        />
      ))}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-borda bg-fundo/95 p-3 backdrop-blur lg:left-72">
        <div className="mx-auto flex max-w-3xl flex-col gap-1">
          {problemas.length > 0 && <p className="text-center text-sm text-laranja">{problemas[0]}</p>}
          <div className="flex gap-2">
            <Botao variante="secundario" onClick={onVoltar} aria-label="Voltar">
              ←
            </Botao>
            <Botao
              tamanho="xl"
              largo
              disabled={problemas.length > 0}
              onClick={() => onComecar({ ...config, modoTimes: usaTimes })}
            >
              Começar 🍿
            </Botao>
          </div>
        </div>
      </div>
    </div>
  );
}
