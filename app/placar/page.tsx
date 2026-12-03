import type { Metadata } from "next";
import { TelaPlacar } from "@/components/telas/TelaPlacar";

export const metadata: Metadata = { title: "Placar" };

export default function Page() {
  return <TelaPlacar />;
}
