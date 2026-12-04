"use client";

import { Botao } from "@/components/ui";
import { cn } from "@/lib/util";
import { Dados, Peao } from "../cliente/partes";
import type { JogadorSala, SalaPublica } from "../tipos";
import { aluguel, CASAS, custoMelhoria, GRUPOS, MAX_NIVEL, posicaoNoGrid, type Casa } from "./casas";
import type { EstadoMagnata } from "./estado";

type Prop = Extract<Casa, { tipo: "propriedade" }>;
const brl = (v: number) => `R$${v}`;

function grupoCompleto(e: EstadoMagnata, grupo: string, dono: string) {
  return CASAS.every((c, i) => c.tipo !== "propriedade" || c.grupo !== grupo || e.donos[i]?.dono === dono);
}

/** Tabuleiro grande, pra TV/PC */
export function TabuleiroMagnata({ sala }: { sala: SalaPublica<EstadoMagnata> }) {
  const e = sala.estado!;
  const porId = new Map(sala.jogadores.map((j) => [j.id, j]));
  const daVez = e.ordem[e.vez];

  return (
    <div className="grid aspect-square w-full grid-cols-9 grid-rows-9 gap-[3px] rounded-2xl bg-borda p-[3px]">
      {CASAS.map((c, i) => {
        const { linha, coluna } = posicaoNoGrid(i);
        const dono = e.donos[i];
        const corDono = dono ? porId.get(dono.dono)?.cor : undefined;
        const aqui = e.ordem.filter((id) => e.jogadores[id].posicao === i && !e.jogadores[id].falido);
        const canto = i % 8 === 0;
        return (
          <div
            key={i}
            className={cn("relative flex flex-col items-center justify-start overflow-hidden rounded-md bg-painel text-center", canto && "bg-painel-2")}
            style={{ gridRow: linha + 1, gridColumn: coluna + 1, boxShadow: corDono ? `inset 0 0 0 3px ${corDono}` : undefined }}
          >
            {c.tipo === "propriedade" && <div className="h-[14%] w-full shrink-0" style={{ background: GRUPOS[c.grupo].cor }} />}
            <span className="mt-[4%] text-[clamp(0.9rem,2.2vmin,2rem)] leading-none">{c.emoji}</span>
            <span className="line-clamp-2 px-0.5 text-[clamp(0.45rem,1.05vmin,0.85rem)] font-semibold leading-tight">{c.nome}</span>
            {c.tipo === "propriedade" && (
              <span className="text-[clamp(0.45rem,1vmin,0.8rem)] text-apagado">
                {dono ? `${"⭐".repeat(dono.nivel)}🔑${brl(aluguel(c, dono.nivel, grupoCompleto(e, c.grupo, dono.dono)))}` : brl(c.preco)}
              </span>
            )}
            {aqui.length > 0 && (
              <div className="absolute inset-x-0 bottom-[3%] flex flex-wrap justify-center gap-0.5">
                {aqui.map((id) => (
                  <Peao key={id} jogador={porId.get(id)!} tamanho={Math.max(14, 22 - aqui.length * 2)} destaque={id === daVez} />
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div className="col-span-7 col-start-2 row-span-7 row-start-2 flex flex-col items-center justify-center gap-3 rounded-xl bg-fundo p-4 text-center">
        <p className="font-display text-[clamp(1.2rem,3.5vmin,3rem)] font-bold">
          <span className="texto-pipoca">Magnata da Medicina</span> 🏥
        </p>
        <Dados valores={e.dados} chave={e.movimento} tamanho="text-[clamp(3rem,9vmin,7rem)]" />
        {e.fase !== "fim" && porId.get(daVez) && (
          <p className="text-[clamp(0.9rem,2.2vmin,1.6rem)]">
            Vez de <b style={{ color: porId.get(daVez)!.cor }}>{porId.get(daVez)!.nome}</b>
            {e.maxRodadas > 0 && <span className="text-apagado"> · rodada {Math.min(e.rodada, e.maxRodadas)}/{e.maxRodadas}</span>}
          </p>
        )}
        {e.ultimaCarta && (
          <p className="max-w-[80%] animate-surgir rounded-xl border border-pipoca/50 bg-pipoca/10 px-4 py-2 text-[clamp(0.8rem,1.8vmin,1.3rem)]">🃏 {e.ultimaCarta}</p>
        )}
        <ul className="w-full max-w-[90%] space-y-0.5 text-left text-[clamp(0.65rem,1.5vmin,1.05rem)] text-apagado">
          {sala.log.slice(-4).map((l, i) => (
            <li key={sala.versao + "-" + i} className="truncate">
              {l}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function PlacarMagnata({ sala }: { sala: SalaPublica<EstadoMagnata> }) {
  const e = sala.estado!;
  const daVez = e.ordem[e.vez];
  return (
    <ul className="space-y-2">
      {e.ordem.map((id) => {
        const j = sala.jogadores.find((x) => x.id === id)!;
        const st = e.jogadores[id];
        const props = Object.entries(e.donos).filter(([, d]) => d.dono === id);
        return (
          <li key={id} className={cn("rounded-xl border bg-painel p-3", id === daVez && e.fase !== "fim" ? "border-pipoca" : "border-borda", st.falido && "opacity-40")}>
            <div className="flex items-center gap-2">
              <Peao jogador={j} tamanho={26} />
              <span className="flex-1 truncate font-semibold">{j.nome}</span>
              <span className="font-display text-lg font-bold text-sim">{st.falido ? "falido ☠️" : brl(st.dinheiro)}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {st.preso > 0 && <span className="text-xs">🚑 no plantão</span>}
              {props.map(([i, d]) => {
                const c = CASAS[+i] as Prop;
                return (
                  <span key={i} title={c.nome} className="rounded px-1 text-xs" style={{ background: GRUPOS[c.grupo].cor + "33", color: GRUPOS[c.grupo].cor }}>
                    {c.emoji}
                    {d.nivel > 0 && d.nivel}
                  </span>
                );
              })}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Controle no celular de cada jogador */
export function ControleMagnata({
  sala,
  eu,
  agir,
}: {
  sala: SalaPublica<EstadoMagnata>;
  eu: string;
  agir: (a: Record<string, unknown>) => void;
}) {
  const e = sala.estado!;
  const me = e.jogadores[eu];
  const porId = new Map<string, JogadorSala>(sala.jogadores.map((j) => [j.id, j]));
  const daVez = e.ordem[e.vez];
  const minhaVez = daVez === eu && e.fase !== "fim";
  const casa = CASAS[me.posicao];
  const minhas = Object.entries(e.donos)
    .filter(([, d]) => d.dono === eu)
    .map(([i, d]) => ({ i: +i, d, c: CASAS[+i] as Prop }));
  const podeMelhorar = minhaVez && (e.fase === "rolar" || e.fase === "fimVez");

  if (me.falido) {
    return (
      <div className="py-10 text-center">
        <p className="text-7xl">☠️</p>
        <p className="mt-3 font-display text-2xl font-bold">Você faliu!</p>
        <p className="text-apagado">Fica de plateia e torce pro pior pros outros.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-borda bg-painel p-4 text-center">
        <p className="text-sm text-apagado">Seu saldo</p>
        <p className="font-display text-5xl font-bold text-sim">{brl(me.dinheiro)}</p>
        <p className="mt-1 text-apagado">
          📍 {casa.emoji} {casa.nome}
        </p>
      </div>

      <Dados valores={e.dados} chave={e.movimento} tamanho="text-6xl" />

      {!minhaVez ? (
        <p className="rounded-2xl bg-painel-2 p-4 text-center text-lg">
          ⏳ Vez de <b style={{ color: porId.get(daVez)?.cor }}>{porId.get(daVez)?.nome}</b>
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-center font-display text-2xl font-bold text-pipoca">Sua vez!</p>
          {e.fase === "rolar" && (
            <Botao tamanho="xl" largo className="min-h-24 text-3xl" onClick={() => agir({ tipo: "rolar" })}>
              🎲 Rolar dados
            </Botao>
          )}
          {e.fase === "comprar" && casa.tipo === "propriedade" && (
            <>
              <p className="text-center">
                {casa.emoji} <b>{casa.nome}</b> está à venda. Aluguel base {brl(aluguel(casa, 0, false))}.
              </p>
              <Botao variante="sucesso" tamanho="xl" largo onClick={() => agir({ tipo: "comprar" })}>
                🔑 Comprar por {brl(casa.preco)}
              </Botao>
              <Botao variante="secundario" largo onClick={() => agir({ tipo: "recusar" })}>
                Não quero
              </Botao>
            </>
          )}
          {e.fase === "fimVez" && (
            <Botao tamanho="xl" largo onClick={() => agir({ tipo: "terminar" })}>
              {e.dados && e.dados[0] === e.dados[1] && me.preso === 0 ? "🔁 Tirei dupla, jogar de novo" : "✅ Terminar minha vez"}
            </Botao>
          )}
          {e.fase === "preso" && (
            <>
              <p className="text-center">🚑 Você está no Plantão 24h.</p>
              <Botao tamanho="xl" largo disabled={me.dinheiro < 50} onClick={() => agir({ tipo: "pagarFianca" })}>
                💰 Pagar R$50 e jogar
              </Botao>
              <Botao variante="secundario" largo onClick={() => agir({ tipo: "esperar" })}>
                😮‍💨 Cumprir o plantão (perde a vez)
              </Botao>
            </>
          )}
        </div>
      )}

      {minhas.length > 0 && (
        <div>
          <p className="mb-2 font-display text-lg font-semibold">Suas propriedades</p>
          <ul className="space-y-1.5">
            {minhas.map(({ i, d, c }) => {
              const completo = grupoCompleto(e, c.grupo, eu);
              const custo = custoMelhoria(c);
              const pode = podeMelhorar && completo && d.nivel < MAX_NIVEL && me.dinheiro >= custo;
              return (
                <li key={i} className="flex items-center gap-2 rounded-xl bg-painel p-2.5" style={{ boxShadow: `inset 4px 0 0 ${GRUPOS[c.grupo].cor}` }}>
                  <span className="text-2xl">{c.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{c.nome}</span>
                    <span className="block text-xs text-apagado">
                      {"⭐".repeat(d.nivel) || "sem reforma"} · aluguel {brl(aluguel(c, d.nivel, completo))}
                    </span>
                  </span>
                  {d.nivel < MAX_NIVEL && (
                    <Botao tamanho="md" variante="secundario" disabled={!pode} onClick={() => agir({ tipo: "melhorar", casa: i })} title={completo ? "" : "Precisa do grupo completo"}>
                      🏗️ {brl(custo)}
                    </Botao>
                  )}
                </li>
              );
            })}
          </ul>
          {!minhas.some(({ c }) => grupoCompleto(e, c.grupo, eu)) && (
            <p className="mt-2 text-xs text-apagado">Junte todas as propriedades de uma cor pra dobrar o aluguel e poder reformar.</p>
          )}
        </div>
      )}
    </div>
  );
}

export function RankingMagnata({ sala }: { sala: SalaPublica<EstadoMagnata> }) {
  const e = sala.estado!;
  return (
    <ol className="space-y-2">
      {e.ranking.map((r, i) => {
        const j = sala.jogadores.find((x) => x.id === r.id)!;
        return (
          <li key={r.id} className={cn("flex items-center gap-3 rounded-2xl border bg-painel p-3", i === 0 ? "border-pipoca" : "border-borda")}>
            <span className="w-8 text-center font-display text-xl font-bold">{["🥇", "🥈", "🥉"][i] ?? `${i + 1}º`}</span>
            <Peao jogador={j} tamanho={30} />
            <span className="flex-1 font-semibold">{j.nome}</span>
            <span className="font-display text-xl font-bold text-sim">{e.jogadores[r.id].falido ? "falido" : brl(r.total)}</span>
          </li>
        );
      })}
    </ol>
  );
}
