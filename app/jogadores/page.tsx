import type { Metadata } from "next";
import { TelaJogadores } from "@/components/telas/TelaJogadores";

export const metadata: Metadata = { title: "Jogadores" };

export default function Page() {
  return <TelaJogadores />;
}
