import type { Metadata } from "next";
import { GradeJogos } from "@/components/GradeJogos";
import { ResumoGrupo } from "@/components/ResumoGrupo";
import { Pagina, TituloPagina } from "@/components/ui";

export const metadata: Metadata = { title: "Jogos" };

export default function Jogos() {
  return (
    <Pagina>
      <TituloPagina emoji="🎲" titulo="Jogos" subtitulo="Escolhe um e passa o celular." />
      <GradeJogos />
      <ResumoGrupo />
    </Pagina>
  );
}
