import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GameShell } from "@/components/jogo/GameShell";
import { Pagina } from "@/components/ui";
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

/** Esqueleto no formato da tela de apresentação, enquanto o jogo carrega */
function CarregandoJogo() {
  return (
    <Pagina>
      <div className="flex animate-pulse flex-col items-center">
        <div className="h-24 w-24 rounded-3xl bg-painel" />
        <div className="mt-4 h-9 w-56 rounded-xl bg-painel" />
        <div className="mt-3 h-5 w-72 max-w-full rounded-lg bg-painel" />
        <div className="mt-6 h-48 w-full rounded-2xl bg-painel" />
      </div>
    </Pagina>
  );
}

async function Jogo({ params }: { params: Promise<{ id: string }> }) {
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

export default function PaginaJogo({ params }: PageProps<"/jogos/[id]">) {
  return (
    <Suspense fallback={<CarregandoJogo />}>
      <Jogo params={params} />
    </Suspense>
  );
}
