"use client";

import Link from "next/link";
import { Avatar } from "./ui";
import { useHidratado, useJogadores } from "@/lib/store";

export function ResumoGrupo() {
  const jogadores = useJogadores();
  const hidratado = useHidratado();

  if (!hidratado) return <div className="mt-6 h-[76px] rounded-2xl bg-painel" />;

  if (jogadores.length === 0) {
    return (
      <Link
        href="/jogadores"
        className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed border-pipoca/60 bg-pipoca/10 p-4 transition active:scale-[0.99]"
      >
        <span className="text-3xl" aria-hidden>
          👥
        </span>
        <span>
          <span className="block font-display text-lg font-semibold text-pipoca">
            Primeiro, quem vai jogar?
          </span>
          <span className="text-sm text-apagado">Toque aqui pra cadastrar a galera</span>
        </span>
      </Link>
    );
  }

  return (
    <Link
      href="/jogadores"
      className="mt-6 flex items-center gap-3 rounded-2xl border border-borda bg-painel p-4 transition hover:border-pipoca/40 active:scale-[0.99]"
    >
      <span className="flex -space-x-2">
        {jogadores.slice(0, 6).map((j) => (
          <Avatar key={j.id} jogador={j} tamanho={36} className="ring-2 ring-painel" />
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">
          {jogadores.length} {jogadores.length === 1 ? "jogador" : "jogadores"} na área
        </span>
        <span className="block truncate text-sm text-apagado">
          {jogadores.map((j) => j.nome).join(", ")}
        </span>
      </span>
      <span className="text-apagado" aria-hidden>
        ›
      </span>
    </Link>
  );
}
