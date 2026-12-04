import Image from "next/image";
import Link from "next/link";
import foto from "@/public/pipokafoto.jpeg";
import { GradeJogos } from "@/components/GradeJogos";
import { ResumoGrupo } from "@/components/ResumoGrupo";

export default function Inicio() {
  return (
    <div>
      <section className="relative isolate overflow-hidden">
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-[21/9]">
          <Image
            src={foto}
            alt="A galera da Pipokinha reunida, de preto e com estetoscópio"
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) calc(100vw - 18rem), 100vw"
            className="object-cover object-[50%_30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-fundo via-fundo/30 to-transparent" />
        </div>
        <div className="relative -mt-24 px-4 pb-2 sm:-mt-32 sm:px-8">
          <h1 className="animate-pular font-display text-5xl font-bold leading-none sm:text-7xl">
            <span className="texto-pipoca">Pipokinha</span> <span aria-hidden>🍿</span>
          </h1>
          <p className="mt-3 max-w-md text-lg text-texto/90">
            15 jogos pra jogar passando o celular. Sem internet, sem cadastro, sem desculpa.
          </p>
          <Link
            href="/jogos"
            className="mt-5 inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pipoca to-laranja px-10 font-display text-2xl font-bold text-fundo shadow-xl shadow-laranja/25 transition hover:brightness-110 active:scale-[0.97] max-sm:w-full"
          >
            Bora jogar 🎉
          </Link>
        </div>
      </section>

      <div className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6">
        <ResumoGrupo />
        <Link
          href="/tabuleiro"
          className="mt-6 flex items-center gap-4 rounded-3xl border border-pipoca/40 bg-gradient-to-r from-pipoca/15 to-laranja/10 p-4 transition hover:border-pipoca active:scale-[0.99]"
        >
          <span className="text-4xl" aria-hidden>
            🎲
          </span>
          <span className="flex-1">
            <span className="block font-display text-xl font-bold">Tabuleiro online</span>
            <span className="block text-sm text-apagado">Magnata da Medicina e Trilha: tabuleiro na TV, dado no celular de cada um.</span>
          </span>
          <span className="font-display text-xl text-pipoca" aria-hidden>
            →
          </span>
        </Link>
        <h2 className="mb-3 mt-8 font-display text-2xl font-bold">Escolhe o jogo</h2>
        <GradeJogos />
      </div>
    </div>
  );
}
