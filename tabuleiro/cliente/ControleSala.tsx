"use client";

import Link from "next/link";
import { useState } from "react";
import { Botao, Pagina } from "@/components/ui";
import { useHidratado } from "@/lib/store";
import { ControleMagnata, RankingMagnata } from "../magnata/Telas";
import type { EstadoMagnata } from "../magnata/estado";
import { ControleTrilha, VencedorTrilha } from "../trilha/Telas";
import type { EstadoTrilha } from "../trilha/estado";
import { INFO_TABULEIROS, type SalaPublica } from "../tipos";
import { Aviso, Conexao, Peao } from "./partes";
import { lerCredencial, postarSala, salvarCredencial, useSala, type CredencialSala } from "./useSala";

const NOME_SALVO = "pipokinha:sala:nome";

function lerNome() {
  try {
    return window.localStorage.getItem(NOME_SALVO) ?? "";
  } catch {
    return "";
  }
}

export function ControleSala({ codigo }: { codigo: string }) {
  const hidratado = useHidratado();
  // credencial nova (acabou de entrar) ou a salva no aparelho (reconexão)
  const [nova, setNova] = useState<CredencialSala | null>(null);
  const [saiu, setSaiu] = useState(false);
  if (!hidratado) return <Pagina>{null}</Pagina>;
  const cred = saiu ? nova : (nova ?? lerCredencial(codigo));

  const definir = (c: CredencialSala | null) => {
    salvarCredencial(codigo, c);
    setNova(c);
    setSaiu(c === null);
  };

  if (!cred) return <Entrar codigo={codigo} onEntrou={definir} />;
  if (cred.host)
    return (
      <Pagina>
        <div className="py-12 text-center">
          <p className="text-6xl">📺</p>
          <p className="mt-3 font-display text-2xl font-bold">Esse aparelho é a tela da sala {codigo}</p>
          <Link href={`/tabuleiro/${codigo}/tela`} className="mt-4 inline-block font-semibold text-pipoca underline underline-offset-4">
            Abrir o tabuleiro
          </Link>
        </div>
      </Pagina>
    );

  return (
<Controle key={cred.token} codigo={codigo} token={cred.token} onCredencial={definir} />
  );
}

function Entrar({ codigo, onEntrou, motivo }: { codigo: string; onEntrou: (c: CredencialSala) => void; motivo?: string }) {
  const [nome, setNome] = useState(lerNome);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(ev: React.FormEvent) {
    ev.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErro(null);
    const r = await postarSala(codigo, { tipo: "entrar", nome });
    setEnviando(false);
    if (typeof r.token === "string") {
      try {
        window.localStorage.setItem(NOME_SALVO, nome.trim());
      } catch {
        // tanto faz
      }
      onEntrou({ token: r.token, host: false });
    } else setErro(typeof r.erro === "string" ? r.erro : "Não deu pra entrar");
  }

  return (
    <Pagina>
      <form onSubmit={entrar} className="mx-auto max-w-sm space-y-4 pt-8 text-center">
        <p className="text-6xl">📱</p>
        <h1 className="font-display text-3xl font-bold">
          Entrar na sala <span className="tracking-widest text-pipoca">{codigo}</span>
        </h1>
        {motivo && <p className="rounded-xl bg-laranja/15 px-3 py-2 text-sm text-laranja">{motivo}</p>}
        <label className="block text-left">
          <span className="mb-1 block text-sm font-semibold text-apagado">Seu nome</span>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={20}
            autoComplete="nickname"
            autoFocus
            placeholder="Como a galera te chama"
            className="w-full rounded-2xl border border-borda bg-painel px-4 py-4 text-lg outline-none focus:border-pipoca"
          />
        </label>
        {erro && (
          <p role="alert" className="font-semibold text-nao">
            {erro}
          </p>
        )}
        <Botao type="submit" tamanho="xl" largo disabled={!nome.trim() || enviando}>
          {enviando ? "Entrando…" : "Entrar 🎲"}
        </Botao>
      </form>
    </Pagina>
  );
}

function Controle({ codigo, token, onCredencial }: { codigo: string; token: string; onCredencial: (c: CredencialSala | null) => void }) {
  const { vista, erro, conectado, agir, aviso } = useSala<unknown>(codigo, token);

  if (erro)
    return (
      <Pagina>
        <div className="py-12 text-center">
          <p className="text-6xl">🫥</p>
          <p className="mt-3 font-display text-2xl font-bold">Sala {codigo} não encontrada</p>
          <p className="mt-1 text-apagado">Ela pode ter expirado. Pede o código novo pra quem está com a tela.</p>
          <Link href="/tabuleiro" className="mt-4 inline-block font-semibold text-pipoca underline underline-offset-4">
            Digitar outro código
          </Link>
        </div>
      </Pagina>
    );
  if (!vista) return <Pagina>{<p className="py-12 text-center text-apagado">Conectando…</p>}</Pagina>;

  const { sala, eu } = vista;
  // token desconhecido: removido pela tela ou o servidor reiniciou
  if (!eu) {
    return (
      <Entrar
        codigo={codigo}
        motivo={sala.fase === "lobby" ? "Você não está mais na sala. Entra de novo:" : "Você não está nessa partida. Espera a próxima rodada ou entra quando voltar pro lobby."}
        onEntrou={onCredencial}
      />
    );
  }

  const me = sala.jogadores.find((j) => j.id === eu)!;
  const info = INFO_TABULEIROS[sala.jogo];

  return (
    <Pagina>
      <header className="mb-4 flex items-center gap-2 pt-2">
        <Peao jogador={me} tamanho={34} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-lg font-bold">{me.nome}</span>
          <span className="block text-xs text-apagado">
            {info.emoji} {info.nome} · sala {sala.codigo}
          </span>
        </span>
        <Conexao conectado={conectado} />
      </header>

      {sala.fase === "lobby" && (
        <Espera
          sala={sala}
          onSair={async () => {
            await postarSala(codigo, { tipo: "sair", token });
            onCredencial(null);
          }}
        />
      )}

      {sala.fase === "jogando" &&
        (sala.jogo === "magnata" ? (
          <ControleMagnata sala={sala as SalaPublica<EstadoMagnata>} eu={eu} agir={agir} />
        ) : (
          <ControleTrilha sala={sala as SalaPublica<EstadoTrilha>} eu={eu} agir={agir} />
        ))}

      {sala.fase === "fim" && (
        <div className="space-y-4">
          <p className="text-center font-display text-3xl font-bold">Fim de jogo! 🎉</p>
          {sala.jogo === "magnata" ? <RankingMagnata sala={sala as SalaPublica<EstadoMagnata>} /> : <VencedorTrilha sala={sala as SalaPublica<EstadoTrilha>} />}
          <p className="text-center text-apagado">Quer revanche? A tela pode começar uma nova partida.</p>
        </div>
      )}
      <Aviso texto={aviso} />
    </Pagina>
  );
}

function Espera({ sala, onSair }: { sala: SalaPublica; onSair: () => void }) {
  return (
    <div className="space-y-5 text-center">
      <div className="rounded-3xl border border-borda bg-painel p-6">
        <p className="animate-pular text-6xl">🍿</p>
        <p className="mt-3 font-display text-2xl font-bold">Você está dentro!</p>
        <p className="text-apagado">Olha pra tela grande. O jogo começa quando todo mundo entrar.</p>
      </div>
      <ul className="flex flex-wrap justify-center gap-2">
        {sala.jogadores.map((j) => (
          <li key={j.id} className="flex items-center gap-1.5 rounded-full bg-painel py-1 pl-1 pr-3">
            <Peao jogador={j} tamanho={26} />
            <span className="text-sm font-semibold">{j.nome}</span>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onSair} className="text-sm text-apagado underline underline-offset-4">
        Sair da sala
      </button>
    </div>
  );
}
