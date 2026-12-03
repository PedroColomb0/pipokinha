import Link from "next/link";
import { Pagina } from "@/components/ui";

export default function NaoEncontrado() {
  return (
    <Pagina className="text-center">
      <p className="mt-16 text-7xl" aria-hidden>
        🍿
      </p>
      <h1 className="mt-4 font-display text-3xl font-bold">Essa pipoca não estourou</h1>
      <p className="mt-2 text-apagado">A página que você procurou não existe.</p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-14 items-center rounded-2xl bg-gradient-to-r from-pipoca to-laranja px-8 font-display text-lg font-bold text-fundo"
      >
        Voltar pro início
      </Link>
    </Pagina>
  );
}
