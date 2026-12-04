"use client";

import { useCallback, useEffect, useState } from "react";
import type { VistaSala } from "../tipos";

const chave = (codigo: string) => `pipokinha:sala:${codigo}`;

export interface CredencialSala {
  token: string;
  host: boolean;
}

export function lerCredencial(codigo: string): CredencialSala | null {
  try {
    const bruto = window.localStorage.getItem(chave(codigo));
    return bruto ? (JSON.parse(bruto) as CredencialSala) : null;
  } catch {
    return null;
  }
}

export function salvarCredencial(codigo: string, cred: CredencialSala | null) {
  try {
    if (cred) window.localStorage.setItem(chave(codigo), JSON.stringify(cred));
    else window.localStorage.removeItem(chave(codigo));
  } catch {
    // sem localStorage: a pessoa só perde a reconexão automática
  }
}

export async function postarSala(codigo: string, corpo: Record<string, unknown>): Promise<Record<string, unknown>> {
  try {
    const r = await fetch(`/api/salas/${encodeURIComponent(codigo)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
    return (await r.json()) as Record<string, unknown>;
  } catch {
    return { erro: "Sem conexão com o servidor" };
  }
}

/** Assina a sala via Server-Sent Events. O EventSource reconecta sozinho se a rede cair. */
export function useSala<E>(codigo: string, token: string) {
  const [vista, setVista] = useState<VistaSala<E> | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [conectado, setConectado] = useState(false);

  useEffect(() => {
    const es = new EventSource(`/api/salas/${encodeURIComponent(codigo)}/stream?t=${encodeURIComponent(token)}`);
    es.onopen = () => setConectado(true);
    es.onerror = () => setConectado(false);
    es.onmessage = (ev) => {
      try {
        const dados = JSON.parse(ev.data) as VistaSala<E> | { erro: string };
        if ("erro" in dados) {
          setErro(dados.erro);
          es.close();
        } else {
          setVista(dados);
          setErro(null);
        }
      } catch {
        // mensagem quebrada: ignora e espera a próxima
      }
    };
    return () => es.close();
  }, [codigo, token]);

  const [aviso, setAviso] = useState<string | null>(null);

  const agir = useCallback(
    async (acao: Record<string, unknown>, silencioso = false) => {
      const r = await postarSala(codigo, { tipo: "acao", token, acao });
      if (typeof r.erro === "string" && !silencioso) setAviso(r.erro);
      return r;
    },
    [codigo, token],
  );

  const comandar = useCallback(
    async (comando: Record<string, unknown>) => {
      const r = await postarSala(codigo, { tipo: "host", token, comando });
      if (typeof r.erro === "string") setAviso(r.erro);
      return r;
    },
    [codigo, token],
  );

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 3500);
    return () => window.clearTimeout(t);
  }, [aviso]);

  return { vista, erro, conectado, agir, comandar, aviso };
}
