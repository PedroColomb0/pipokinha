"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { catalogo } from "@/games/catalogo";
import { acoes, useEstado } from "@/lib/store";
import { cn } from "@/lib/util";

const principais = [
  { href: "/", rotulo: "Início", emoji: "🏠" },
  { href: "/jogadores", rotulo: "Jogadores", emoji: "👥" },
  { href: "/placar", rotulo: "Placar", emoji: "🏆" },
  { href: "/jogos", rotulo: "Todos os jogos", emoji: "🃏" },
  { href: "/tabuleiro", rotulo: "Tabuleiro online", emoji: "🎲" },
];

function Logo({ aoNavegar }: { aoNavegar?: () => void }) {
  return (
    <Link href="/" onNavigate={aoNavegar} className="font-display text-2xl font-bold tracking-tight">
      <span className="texto-pipoca">Pipokinha</span> <span aria-hidden>🍿</span>
    </Link>
  );
}

function BotaoSom() {
  const ligado = useEstado((e) => e.som);
  return (
    <button
      type="button"
      onClick={() => acoes.alternarSom()}
      className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-apagado hover:bg-painel-2"
      aria-label={ligado ? "Desligar som" : "Ligar som"}
      title={ligado ? "Som ligado" : "Som desligado"}
    >
      {ligado ? "🔊" : "🔇"}
    </button>
  );
}

/**
 * O link ativo depende da URL. Em rotas com parâmetro livre (ex: /tabuleiro/ABCD) a URL só existe
 * na hora do pedido, então a navegação sem destaque entra no shell estático e o destaque chega depois.
 */
function Navegacao({ aoNavegar }: { aoNavegar?: () => void }) {
  return (
    <Suspense fallback={<ListaNavegacao caminho={null} aoNavegar={aoNavegar} />}>
      <NavegacaoAtiva aoNavegar={aoNavegar} />
    </Suspense>
  );
}

function NavegacaoAtiva({ aoNavegar }: { aoNavegar?: () => void }) {
  return <ListaNavegacao caminho={usePathname()} aoNavegar={aoNavegar} />;
}

function ListaNavegacao({ caminho, aoNavegar }: { caminho: string | null; aoNavegar?: () => void }) {
  const item = (href: string, emoji: string, rotulo: string) => {
    const ativo = caminho !== null && (href === "/" ? caminho === "/" : caminho === href || caminho.startsWith(href + "/"));
    return (
      <li key={href}>
        <Link
          href={href}
          onNavigate={aoNavegar}
          aria-current={ativo ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-semibold transition",
            ativo ? "bg-pipoca/15 text-pipoca" : "text-apagado hover:bg-painel-2 hover:text-texto",
          )}
        >
          <span className="w-6 text-center text-lg" aria-hidden>
            {emoji}
          </span>
          <span className="truncate">{rotulo}</span>
        </Link>
      </li>
    );
  };
  return (
    <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Menu">
      <ul className="space-y-0.5">{principais.map((p) => item(p.href, p.emoji, p.rotulo))}</ul>
      <p className="mb-1 mt-5 px-3 text-xs font-bold uppercase tracking-widest text-apagado/70">
        Jogos
      </p>
      <ul className="space-y-0.5">
        {catalogo.map((j) => item(`/jogos/${j.id}`, j.emoji, j.nome))}
      </ul>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    const overflowAntes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", aoTeclar);
    return () => {
      document.body.style.overflow = overflowAntes;
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  return (
    <div className="min-h-dvh">
      {/* Sidebar fixa no desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-borda bg-painel lg:flex">
        <div className="flex h-16 items-center justify-between px-5">
          <Logo />
          <BotaoSom />
        </div>
        <Navegacao />
      </aside>

      {/* Barra do topo no celular */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-borda bg-fundo/85 px-2 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-painel-2"
          aria-label="Abrir menu"
          aria-expanded={aberto}
          aria-controls="menu-lateral"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </button>
        <Logo />
        <BotaoSom />
      </header>

      {/* Drawer no celular */}
      <div
        className={cn("fixed inset-0 z-50 lg:hidden", aberto ? "visible" : "invisible")}
        aria-hidden={!aberto}
      >
        <div
          className={cn(
            "absolute inset-0 bg-black/60 transition-opacity duration-300",
            aberto ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setAberto(false)}
        />
        <aside
          id="menu-lateral"
          className={cn(
            "absolute inset-y-0 left-0 flex w-[82%] max-w-80 flex-col border-r border-borda bg-painel shadow-2xl transition-transform duration-300",
            aberto ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-14 items-center justify-between pl-5 pr-2">
            <Logo aoNavegar={() => setAberto(false)} />
            <button
              type="button"
              onClick={() => setAberto(false)}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl text-apagado hover:bg-painel-2"
              aria-label="Fechar menu"
            >
              ×
            </button>
          </div>
          <Navegacao aoNavegar={() => setAberto(false)} />
        </aside>
      </div>

      <main className="lg:pl-72">{children}</main>
    </div>
  );
}
