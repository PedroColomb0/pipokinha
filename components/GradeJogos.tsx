import Link from "next/link";
import { catalogo } from "@/games/catalogo";

export function GradeJogos() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {catalogo.map((j, i) => (
        <li key={j.id} className="animate-surgir" style={{ animationDelay: `${i * 30}ms` }}>
          <Link
            href={`/jogos/${j.id}`}
            className="group flex h-full flex-col rounded-2xl border border-borda bg-painel p-3.5 transition hover:-translate-y-0.5 hover:border-pipoca/50 active:scale-[0.98] sm:p-4"
            style={{ boxShadow: `inset 0 3px 0 0 ${j.cor}` }}
          >
            <span className="text-3xl sm:text-4xl" aria-hidden>
              {j.emoji}
            </span>
            <span className="mt-2 font-display text-base font-semibold leading-tight sm:text-lg">
              {j.nome}
            </span>
            <span className="mt-1 line-clamp-3 text-[13px] leading-snug text-apagado sm:text-sm">
              {j.descricao}
            </span>
            <span className="mt-auto pt-2 text-xs font-semibold text-apagado/80">
              👥 {j.minJogadores}+ jogadores
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
