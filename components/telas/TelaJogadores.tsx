"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Avatar, Botao, Pagina, TituloPagina } from "@/components/ui";
import { acoes, MAX_JOGADORES, useHidratado, useJogadores, type Jogador } from "@/lib/store";

function LinhaJogador({ jogador }: { jogador: Jogador }) {
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(jogador.nome);
  const [confirmando, setConfirmando] = useState(false);

  function salvar(e?: FormEvent) {
    e?.preventDefault();
    if (nome.trim()) acoes.renomearJogador(jogador.id, nome);
    else setNome(jogador.nome);
    setEditando(false);
  }

  return (
    <li className="flex min-h-16 animate-surgir items-center gap-3 rounded-2xl border border-borda bg-painel px-3 py-2">
      <button
        type="button"
        onClick={() => acoes.trocarCor(jogador.id)}
        aria-label={`Trocar a cor de ${jogador.nome}`}
        title="Trocar cor"
        className="rounded-full transition active:scale-90"
      >
        <Avatar jogador={jogador} tamanho={44} />
      </button>

      {editando ? (
        <form onSubmit={salvar} className="flex min-w-0 flex-1 gap-2">
          <input
            autoFocus
            value={nome}
            maxLength={24}
            onChange={(e) => setNome(e.target.value)}
            onBlur={() => salvar()}
            aria-label="Novo nome"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-pipoca/60 bg-fundo px-3 text-lg outline-none"
          />
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setNome(jogador.nome);
            setEditando(true);
          }}
          className="min-h-11 min-w-0 flex-1 truncate text-left text-lg font-semibold"
          title="Tocar pra editar"
        >
          {jogador.nome}
        </button>
      )}

      {!editando &&
        (confirmando ? (
          <span className="flex shrink-0 gap-1">
            <Botao tamanho="md" variante="perigo" onClick={() => acoes.removerJogador(jogador.id)}>
              Tirar
            </Botao>
            <Botao tamanho="md" variante="fantasma" onClick={() => setConfirmando(false)}>
              Não
            </Botao>
          </span>
        ) : (
          <span className="flex shrink-0">
            <button
              type="button"
              onClick={() => {
                setNome(jogador.nome);
                setEditando(true);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-lg text-apagado hover:bg-painel-2"
              aria-label={`Editar ${jogador.nome}`}
            >
              ✏️
            </button>
            <button
              type="button"
              onClick={() => setConfirmando(true)}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-lg text-apagado hover:bg-painel-2"
              aria-label={`Remover ${jogador.nome}`}
            >
              🗑️
            </button>
          </span>
        ))}
    </li>
  );
}

export function TelaJogadores() {
  const jogadores = useJogadores();
  const hidratado = useHidratado();
  const [nome, setNome] = useState("");
  const cheio = jogadores.length >= MAX_JOGADORES;
  const repetido = jogadores.some(
    (j) => j.nome.trim().toLowerCase() === nome.trim().toLowerCase(),
  );

  function adicionar(e: FormEvent) {
    e.preventDefault();
    if (!nome.trim() || cheio || repetido) return;
    acoes.adicionarJogador(nome);
    setNome("");
  }

  return (
    <Pagina>
      <TituloPagina
        emoji="👥"
        titulo="Jogadores"
        subtitulo={`Quem tá na roda? Até ${MAX_JOGADORES} pessoas. Fica salvo pra próxima.`}
      />

      <form onSubmit={adicionar} className="sticky top-16 z-10 -mx-1 mb-4 flex gap-2 bg-fundo/90 px-1 py-2 backdrop-blur lg:top-2">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder={cheio ? "Lotou! Máximo de 20" : "Nome do jogador"}
          maxLength={24}
          disabled={cheio}
          enterKeyHint="done"
          autoCapitalize="words"
          aria-label="Nome do jogador"
          className="min-h-14 min-w-0 flex-1 rounded-2xl border border-borda bg-painel px-4 text-lg outline-none transition placeholder:text-apagado/60 focus:border-pipoca"
        />
        <Botao type="submit" disabled={!nome.trim() || cheio || repetido} className="shrink-0">
          + Add
        </Botao>
      </form>
      {repetido && nome.trim() && (
        <p className="-mt-2 mb-3 text-sm text-laranja">Já tem alguém com esse nome 👀</p>
      )}

      {!hidratado ? null : jogadores.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borda p-8 text-center">
          <p className="text-5xl" aria-hidden>
            🍿
          </p>
          <p className="mt-3 font-display text-xl font-semibold">Ninguém aqui ainda</p>
          <p className="mt-1 text-apagado">Adiciona a galera aí em cima pra começar.</p>
        </div>
      ) : (
        <>
          <p className="mb-2 text-sm text-apagado">
            {jogadores.length}/{MAX_JOGADORES} · toque no avatar pra trocar a cor, no nome pra editar
          </p>
          <ul className="space-y-2">
            {jogadores.map((j) => (
              <LinhaJogador key={j.id} jogador={j} />
            ))}
          </ul>
          {jogadores.length >= 2 && (
            <Link
              href="/jogos"
              className="mt-6 flex min-h-14 items-center justify-center rounded-2xl bg-gradient-to-r from-pipoca to-laranja font-display text-lg font-bold text-fundo transition active:scale-[0.98]"
            >
              Bora jogar 🎉
            </Link>
          )}
        </>
      )}
    </Pagina>
  );
}
