"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { cn } from "@/lib/util";
import type { JogadorSala } from "../tipos";

const FACES = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

export function Dados({ valores, chave, tamanho = "text-7xl" }: { valores: number[] | null; chave: number; tamanho?: string }) {
  if (!valores) return null;
  return (
    <div key={chave} className="flex justify-center gap-2">
      {valores.map((v, i) => (
        <span key={i} className={cn("inline-block animate-explodir leading-none text-texto drop-shadow-lg", tamanho)} style={{ animationDelay: `${i * 80}ms` }}>
          {FACES[v]}
        </span>
      ))}
    </div>
  );
}

export function Aviso({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return (
    <div role="alert" className="fixed inset-x-3 bottom-4 z-[80] mx-auto max-w-md animate-surgir rounded-2xl bg-nao px-4 py-3 text-center font-semibold text-white shadow-2xl">
      {texto}
    </div>
  );
}

export function Conexao({ conectado }: { conectado: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", conectado ? "text-sim" : "text-laranja")}>
      <span className={cn("h-2 w-2 rounded-full", conectado ? "bg-sim" : "animate-pulsar bg-laranja")} />
      {conectado ? "ao vivo" : "reconectando…"}
    </span>
  );
}

export function Peao({ jogador, tamanho = 22, destaque }: { jogador: JogadorSala; tamanho?: number; destaque?: boolean }) {
  return (
    <span
      title={jogador.nome}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full border-2 border-white/90 font-display font-bold text-white shadow-md", destaque && "animate-pulsar ring-2 ring-pipoca")}
      style={{ width: tamanho, height: tamanho, background: jogador.cor, fontSize: tamanho * 0.5 }}
    >
      {jogador.nome.charAt(0).toUpperCase()}
    </span>
  );
}

/** Link pra entrar na sala. Se a tela foi aberta em localhost, usa o IP da rede pros celulares alcançarem. */
export function useLinkEntrada(codigo: string) {
  const [link, setLink] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    const { protocol, hostname, port, origin } = window.location;
    const caminho = `/tabuleiro/${codigo}`;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      fetch("/api/rede")
        .then((r) => r.json() as Promise<{ ips: string[] }>)
        .then(({ ips }) => {
          if (!vivo) return;
          const ip = ips.find((i) => i.startsWith("192.168.")) ?? ips[0];
          setLink(ip ? `${protocol}//${ip}${port ? ":" + port : ""}${caminho}` : origin + caminho);
        })
        .catch(() => vivo && setLink(origin + caminho));
    } else {
      // o setState fica fora do corpo do efeito pra não renderizar em cascata
      queueMicrotask(() => vivo && setLink(origin + caminho));
    }
    return () => {
      vivo = false;
    };
  }, [codigo]);
  return link;
}

export function QrCode({ texto, className }: { texto: string; className?: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    QRCode.toString(texto, { type: "svg", margin: 1, color: { dark: "#0f0c09", light: "#ffffff" } })
      .then((s) => vivo && setSvg(s))
      .catch(() => vivo && setSvg(null));
    return () => {
      vivo = false;
    };
  }, [texto]);
  if (!svg) return <div className={cn("aspect-square animate-pulse rounded-2xl bg-painel", className)} />;
  return (
    <div
      className={cn("aspect-square overflow-hidden rounded-2xl bg-white p-2", className)}
      role="img"
      aria-label={`QR code para ${texto}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
