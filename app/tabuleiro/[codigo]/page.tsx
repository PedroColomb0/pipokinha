import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagina } from "@/components/ui";
import { ControleSala } from "@/tabuleiro/cliente/ControleSala";

export const metadata: Metadata = { title: "🎲 Controle" };

async function Controle({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  return <ControleSala codigo={codigo.toUpperCase().slice(0, 4)} />;
}

export default function PaginaControle({ params }: PageProps<"/tabuleiro/[codigo]">) {
  return (
    <Suspense fallback={<Pagina>{null}</Pagina>}>
      <Controle params={params} />
    </Suspense>
  );
}
