import type { Metadata } from "next";
import { Pagina, TituloPagina } from "@/components/ui";
import { InicioTabuleiro } from "@/tabuleiro/cliente/Inicio";

export const metadata: Metadata = { title: "🎲 Tabuleiro online" };

export default function PaginaTabuleiro() {
  return (
    <Pagina>
      <TituloPagina emoji="🎲" titulo="Tabuleiro online" subtitulo="Tabuleiro na tela grande, dado no celular de cada um. Em tempo real." />
      <InicioTabuleiro />
    </Pagina>
  );
}
