"use client";

import { useState, type ReactNode } from "react";
import { Avatar, Botao } from "@/components/ui";
import type { Jogador } from "@/lib/store";
import { som } from "@/lib/som";

/**
 * Esconde informação secreta: primeiro mostra "Passe para FULANO",
 * só depois do "Sou eu" mostra o conteúdo. Troque a `key` a cada jogador.
 */
export function TelaPasseOCelular({
  jogador,
  children,
  aviso = "Ninguém mais pode olhar a tela 🤫",
  textoBotao = "Sou eu, pode mostrar",
}: {
  jogador: Jogador;
  children: ReactNode;
  aviso?: string;
  textoBotao?: string;
}) {
  const [revelado, setRevelado] = useState(false);

  if (revelado) return <div className="animate-surgir">{children}</div>;

  return (
    <div className="flex min-h-[60dvh] animate-surgir flex-col items-center justify-center text-center">
      <p className="text-lg text-apagado">Passe o celular para</p>
      <div className="my-5 animate-pular">
        <Avatar jogador={jogador} tamanho={96} />
      </div>
      <p className="break-words px-2 font-display text-4xl font-bold sm:text-5xl" style={{ color: jogador.cor }}>
        {jogador.nome}
      </p>
      <p className="mt-3 text-apagado">{aviso}</p>
      <Botao
        tamanho="xl"
        className="mt-8 w-full max-w-sm"
        onClick={() => {
          som.destravar();
          som.clique();
          setRevelado(true);
        }}
      >
        👋 {textoBotao}
      </Botao>
    </div>
  );
}
