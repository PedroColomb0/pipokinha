import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameShell } from "@/components/jogo/GameShell";
import { catalogo } from "@/games/catalogo";
import { buscarJogo } from "@/games/registry";

export function generateStaticParams() {
  return catalogo.map((j) => ({ id: j.id }));
}

export async function generateMetadata({ params }: PageProps<"/jogos/[id]">): Promise<Metadata> {
  const { id } = await params;
  const jogo = catalogo.find((j) => j.id === id);
  return { title: jogo ? `${jogo.emoji} ${jogo.nome}` : "Jogo" };
}

export default async function PaginaJogo({ params }: PageProps<"/jogos/[id]">) {
  const { id } = await params;
  const jogo = buscarJogo(id);
  if (!jogo) notFound();
  const Componente = jogo.Componente;
  return (
    <GameShell key={id} id={id}>
      <Componente />
    </GameShell>
  );
}
