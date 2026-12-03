import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/util";
import type { Jogador } from "@/lib/store";

type Variante = "primario" | "secundario" | "fantasma" | "perigo" | "sucesso";
type Tamanho = "md" | "lg" | "xl";

const variantes: Record<Variante, string> = {
  primario:
    "bg-gradient-to-r from-pipoca to-laranja text-fundo shadow-lg shadow-laranja/20 hover:brightness-110",
  secundario: "bg-painel-2 text-texto border border-borda hover:bg-borda/60",
  fantasma: "bg-transparent text-apagado hover:text-texto hover:bg-painel-2",
  perigo: "bg-nao text-white hover:brightness-110",
  sucesso: "bg-sim text-white hover:brightness-110",
};

const tamanhos: Record<Tamanho, string> = {
  md: "min-h-11 px-4 text-base rounded-xl",
  lg: "min-h-14 px-6 text-lg rounded-2xl",
  xl: "min-h-16 px-8 text-xl rounded-2xl",
};

export function Botao({
  variante = "primario",
  tamanho = "lg",
  largo,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  tamanho?: Tamanho;
  largo?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 font-display font-semibold transition active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100",
        variantes[variante],
        tamanhos[tamanho],
        largo && "w-full",
        className,
      )}
    />
  );
}

export function Avatar({
  jogador,
  tamanho = 40,
  className,
}: {
  jogador: Pick<Jogador, "nome" | "cor">;
  tamanho?: number;
  className?: string;
}) {
  const inicial = jogador.nome.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold text-white shadow-inner",
        className,
      )}
      style={{
        width: tamanho,
        height: tamanho,
        fontSize: tamanho * 0.45,
        background: `linear-gradient(135deg, ${jogador.cor}, color-mix(in srgb, ${jogador.cor} 60%, black))`,
      }}
    >
      {inicial}
    </span>
  );
}

export function Painel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-borda bg-painel p-4", className)}>{children}</div>
  );
}

export function TituloPagina({
  emoji,
  titulo,
  subtitulo,
}: {
  emoji?: string;
  titulo: string;
  subtitulo?: ReactNode;
}) {
  return (
    <header className="mb-5">
      <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
        {emoji && <span className="mr-2">{emoji}</span>}
        {titulo}
      </h1>
      {subtitulo && <p className="mt-1 text-apagado">{subtitulo}</p>}
    </header>
  );
}

export function Pagina({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-3xl px-4 pb-16 pt-5 sm:px-6 sm:pt-8", className)}>
      {children}
    </div>
  );
}

export function Chip({
  ativo,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { ativo?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      {...props}
      className={cn(
        "inline-flex min-h-11 select-none items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition active:scale-95",
        ativo
          ? "border-pipoca bg-pipoca/15 text-pipoca"
          : "border-borda bg-painel-2 text-apagado hover:text-texto",
        className,
      )}
    />
  );
}

export function NomeJogador({ jogador, className }: { jogador: Jogador; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Avatar jogador={jogador} tamanho={28} />
      <span className="font-semibold">{jogador.nome}</span>
    </span>
  );
}
