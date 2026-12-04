import type { Metadata } from "next";
import { Suspense } from "react";
import { TelaSala } from "@/tabuleiro/cliente/TelaSala";

export const metadata: Metadata = { title: "🎲 Tabuleiro" };

async function Tela({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  return <TelaSala codigo={codigo.toUpperCase().slice(0, 4)} />;
}

export default function PaginaTela({ params }: PageProps<"/tabuleiro/[codigo]/tela">) {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-[70] bg-fundo" />}>
      <Tela params={params} />
    </Suspense>
  );
}
