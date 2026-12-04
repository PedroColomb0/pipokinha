"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Botao } from "@/components/ui";
import { useHidratado } from "@/lib/store";
import { cn } from "@/lib/util";
import { PlacarMagnata, RankingMagnata, TabuleiroMagnata } from "../magnata/Telas";
import type { EstadoMagnata } from "../magnata/estado";
import { PainelTrilha, PlacarTrilha, TabuleiroTrilha, VencedorTrilha } from "../trilha/Telas";
import type { EstadoTrilha } from "../trilha/estado";
import { INFO_TABULEIROS, type SalaPublica } from "../tipos";
import { Aviso, Conexao, Peao, QrCode, useLinkEntrada } from "./partes";
import { lerCredencial, useSala } from "./useSala";

/** Mantém a tela acesa enquanto o tabuleiro está aberto (quando o navegador deixa). */
function useTelaAcesa() {
  useEffect(() => {
    let trava: { release(): Promise<void> } | null = null;
    let vivo = true;
    const pedir = async () => {
      try {
        const wl = (navigator as Navigator & { wakeLock?: { request(t: "screen"): Promise<{ release(): Promise<void> }> } }).wakeLock;
        if (wl && document.visibilityState === "visible") {
          const t = await wl.request("screen");
          if (vivo) trava = t;
          else void t.release();
        }
      } catch {
        // sem permissão: tudo bem
      }
    };
    void pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", pedir);
      void trava?.release().catch(() => {});
    };
  }, []);
}

function Moldura({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-[70] overflow-y-auto bg-fundo">{children}</div>;
}

function Mensagem({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <Moldura>
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-6xl">🎲</p>
        <h1 className="font-display text-3xl font-bold">{titulo}</h1>
        <p className="text-apagado">{texto}</p>
        <Link href="/tabuleiro" className="font-semibold text-pipoca underline underline-offset-4">
          Criar outra sala
        </Link>
      </div>
    </Moldura>
  );
}

export function TelaSala({ codigo }: { codigo: string }) {
  const hidratado = useHidratado();
  if (!hidratado) return <Moldura>{null}</Moldura>;
  const cred = lerCredencial(codigo);
  if (!cred?.host)
    return (
      <Mensagem
        titulo="Essa tela não é a dona da sala"
        texto={`Só o aparelho que criou a sala ${codigo} pode abrir o tabuleiro. Pra jogar, entre pelo celular em /tabuleiro/${codigo}.`}
      />
    );
  return <TelaConectada codigo={codigo} token={cred.token} />;
}

function TelaConectada({ codigo, token }: { codigo: string; token: string }) {
  const { vista, erro, conectado, agir, comandar, aviso } = useSala<unknown>(codigo, token);
  useTelaAcesa();

  if (erro) return <Mensagem titulo="Sala não encontrada" texto="Ela pode ter expirado ou o servidor reiniciou. Cria uma nova, é rapidinho." />;
  if (!vista)
    return (
      <Moldura>
        <div className="flex min-h-full items-center justify-center text-apagado">Conectando na sala {codigo}…</div>
      </Moldura>
    );

  const { sala } = vista;
  const info = INFO_TABULEIROS[sala.jogo];

  return (
    <Moldura>
      <div className="mx-auto max-w-[1600px] p-3 sm:p-5">
        <header className="mb-4 flex flex-wrap items-center gap-3">
          <Link href="/tabuleiro" className="rounded-xl bg-painel px-3 py-2 text-sm font-semibold hover:bg-painel-2">
            ← Sair
          </Link>
          <h1 className="font-display text-2xl font-bold">
            {info.emoji} {info.nome}
          </h1>
          <span className="rounded-xl bg-painel px-3 py-1.5 font-display text-lg font-bold tracking-widest text-pipoca">{sala.codigo}</span>
          <span className="ml-auto">
            <Conexao conectado={conectado} />
          </span>
        </header>

        {sala.fase === "lobby" ? (
          <Lobby sala={sala} comandar={comandar} />
        ) : (
          <Partida sala={sala} agir={agir} comandar={comandar} />
        )}
      </div>
      <Aviso texto={aviso} />
    </Moldura>
  );
}

type Comandar = (c: Record<string, unknown>) => unknown;

function Lobby({ sala, comandar }: { sala: SalaPublica; comandar: Comandar }) {
  const link = useLinkEntrada(sala.codigo);
  const info = INFO_TABULEIROS[sala.jogo];
  const [rodadas, setRodadas] = useState(15);
  const faltam = Math.max(0, info.min - sala.jogadores.length);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
      <section className="rounded-3xl border border-borda bg-painel p-5 text-center">
        <p className="text-apagado">Aponta a câmera do celular ou entra no site com o código</p>
        {link ? <QrCode texto={link} className="mx-auto mt-4 w-full max-w-72" /> : <div className="mx-auto mt-4 aspect-square w-full max-w-72 animate-pulse rounded-2xl bg-painel-2" />}
        <p className="mt-4 font-display text-6xl font-bold tracking-[0.25em] text-pipoca">{sala.codigo}</p>
        {link && <p className="mt-2 break-all text-sm text-apagado">{link}</p>}
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="mb-3 font-display text-2xl font-bold">
            Na sala ({sala.jogadores.length}/{info.max})
          </h2>
          {sala.jogadores.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-borda p-6 text-center text-apagado">Ninguém entrou ainda. Bora, galera! 📱</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {sala.jogadores.map((j) => (
                <li key={j.id} className="flex animate-surgir items-center gap-3 rounded-2xl bg-painel p-3">
                  <Peao jogador={j} tamanho={36} />
                  <span className="flex-1 truncate text-lg font-semibold">{j.nome}</span>
                  <button
                    type="button"
                    onClick={() => comandar({ tipo: "remover", jogador: j.id })}
                    className="rounded-lg px-2 py-1 text-apagado hover:bg-nao/20 hover:text-nao"
                    aria-label={`Remover ${j.nome}`}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {sala.jogo === "magnata" && (
          <div className="rounded-2xl bg-painel p-4">
            <p className="font-semibold">Duração</p>
            <p className="mb-3 text-sm text-apagado">No fim das rodadas, ganha quem tiver mais patrimônio (dinheiro + imóveis).</p>
            <div className="flex flex-wrap gap-2">
              {[10, 15, 25, 0].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={rodadas === n}
                  onClick={() => {
                    setRodadas(n);
                    comandar({ tipo: "opcoes", maxRodadas: n });
                  }}
                  className={cn("rounded-full border px-4 py-2 font-semibold", rodadas === n ? "border-pipoca bg-pipoca text-fundo" : "border-borda")}
                >
                  {n === 0 ? "Até alguém sobrar" : `${n} rodadas`}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-painel-2 p-4 text-sm text-apagado">
          <p className="mb-1 font-semibold text-texto">Como joga</p>
          <p>{info.descricao}</p>
          <p className="mt-1">O tabuleiro fica aqui nessa tela. Cada um usa o próprio celular pra rolar o dado e decidir.</p>
        </div>

        <Botao tamanho="xl" largo disabled={faltam > 0} onClick={() => comandar({ tipo: "iniciar" })}>
          {faltam > 0 ? `Falta${faltam > 1 ? "m" : ""} ${faltam} jogador${faltam > 1 ? "es" : ""}` : "Começar partida 🚀"}
        </Botao>
      </section>
    </div>
  );
}

function Partida({ sala, agir, comandar }: { sala: SalaPublica; agir: (a: Record<string, unknown>, silencioso?: boolean) => unknown; comandar: Comandar }) {
  const [confirmar, setConfirmar] = useState(false);
  const fim = sala.fase === "fim";
  const magnata = sala.jogo === "magnata";

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className={cn(magnata && "mx-auto w-full max-w-[min(100%,calc(100dvh-7rem))]")}>
        {magnata ? <TabuleiroMagnata sala={sala as SalaPublica<EstadoMagnata>} /> : <TabuleiroTrilha sala={sala as SalaPublica<EstadoTrilha>} />}
      </div>

      <aside className="space-y-4">
        {fim && (
          <div className="animate-surgir rounded-3xl border-2 border-pipoca bg-pipoca/10 p-4">
            <p className="mb-3 text-center font-display text-3xl font-bold">Fim de jogo! 🎉</p>
            {magnata ? <RankingMagnata sala={sala as SalaPublica<EstadoMagnata>} /> : <VencedorTrilha sala={sala as SalaPublica<EstadoTrilha>} />}
            <Botao tamanho="xl" largo className="mt-4" onClick={() => comandar({ tipo: "novaPartida" })}>
              🔁 Nova partida
            </Botao>
          </div>
        )}

        {!fim && !magnata && <PainelTrilha sala={sala as SalaPublica<EstadoTrilha>} agir={agir} />}
        {!fim && (magnata ? <PlacarMagnata sala={sala as SalaPublica<EstadoMagnata>} /> : <PlacarTrilha sala={sala as SalaPublica<EstadoTrilha>} />)}

        <div className="rounded-2xl bg-painel p-3">
          <p className="mb-1 text-sm font-semibold text-apagado">O que rolou</p>
          <ul className="max-h-48 space-y-0.5 overflow-y-auto text-sm">
            {[...sala.log].reverse().slice(0, 30).map((l, i) => (
              <li key={sala.versao + "-" + i} className={cn(i > 0 && "text-apagado")}>
                {l}
              </li>
            ))}
          </ul>
        </div>

        {!fim &&
          (confirmar ? (
            <div className="grid grid-cols-2 gap-2">
              <Botao variante="perigo" onClick={() => (setConfirmar(false), agir({ tipo: "encerrar" }))}>
                Encerrar agora
              </Botao>
              <Botao variante="secundario" onClick={() => setConfirmar(false)}>
                Continuar
              </Botao>
            </div>
          ) : (
            <Botao variante="fantasma" largo onClick={() => setConfirmar(true)}>
              🏁 Encerrar partida
            </Botao>
          ))}
      </aside>
    </div>
  );
}
