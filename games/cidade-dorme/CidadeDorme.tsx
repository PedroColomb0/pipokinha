"use client";

import { useState } from "react";
import { lerExtra, useJogo } from "@/components/jogo/contexto";
import { TelaPasseOCelular } from "@/components/jogo/TelaPasseOCelular";
import { Timer } from "@/components/jogo/Timer";
import { Votacao } from "@/components/jogo/Votacao";
import { Avatar, Botao } from "@/components/ui";
import type { Jogador } from "@/lib/store";
import { som } from "@/lib/som";
import { cn, embaralhar, maisVotados, sortear } from "@/lib/util";

type Papel = "lobisomem" | "medico" | "vidente" | "aldeao";

const PAPEIS: Record<Papel, { nome: string; emoji: string; cor: string; missao: string }> = {
  lobisomem: { nome: "Lobisomem", emoji: "🐺", cor: "#ef4444", missao: "Toda noite, escolha com a matilha quem vai ser devorado. De dia, finja ser inocente." },
  medico: { nome: "Médico", emoji: "🩺", cor: "#22c55e", missao: "Toda noite, escolha alguém pra salvar (pode ser você). Finalmente a faculdade serviu pra algo." },
  vidente: { nome: "Vidente", emoji: "🔮", cor: "#a855f7", missao: "Toda noite, descubra se alguém é lobisomem. Use a informação com cuidado." },
  aldeao: { nome: "Aldeão", emoji: "🧑‍🌾", cor: "#ffc23d", missao: "Você não tem poderes. Só sua lábia e seu faro pra caçar os lobos de dia." },
};

const NINGUEM = "__ninguem__";

interface AcoesNoite {
  votosLobos: Record<string, string>;
  protegido: string | null;
}

type Fase =
  | { tipo: "papeis"; indice: number }
  | { tipo: "anoitecer" }
  | { tipo: "noite"; indice: number; acoes: AcoesNoite }
  | { tipo: "amanhecer"; morto: string | null }
  | { tipo: "debate" }
  | { tipo: "votacao" }
  | { tipo: "linchamento"; alvo: string | null }
  | { tipo: "fim"; vencedor: "lobos" | "aldeia" };

function distribuir(jogadores: Jogador[]): Record<string, Papel> {
  const n = jogadores.length;
  const lobos = n <= 6 ? 1 : n <= 11 ? 2 : 3;
  const ordem = embaralhar(jogadores);
  const papeis: Record<string, Papel> = {};
  ordem.forEach((j, i) => {
    papeis[j.id] = i < lobos ? "lobisomem" : i === lobos ? "medico" : i === lobos + 1 ? "vidente" : "aldeao";
  });
  return papeis;
}

function EscolherAlvo({
  opcoes,
  titulo,
  textoBotao,
  onConfirmar,
}: {
  opcoes: Jogador[];
  titulo: string;
  textoBotao: string;
  onConfirmar: (id: string) => void;
}) {
  const [escolha, setEscolha] = useState<string | null>(null);
  return (
    <div>
      <p className="mb-3 text-center text-lg">{titulo}</p>
      <ul className="grid grid-cols-2 gap-2">
        {opcoes.map((j) => (
          <li key={j.id}>
            <button
              type="button"
              onClick={() => setEscolha(j.id)}
              aria-pressed={escolha === j.id}
              className={cn(
                "flex min-h-14 w-full items-center gap-2 rounded-2xl border-2 px-3 text-left font-semibold active:scale-[0.97]",
                escolha === j.id ? "border-pipoca bg-pipoca/15" : "border-borda bg-painel",
              )}
            >
              <Avatar jogador={j} tamanho={28} /> <span className="truncate">{j.nome}</span>
            </button>
          </li>
        ))}
      </ul>
      <Botao tamanho="xl" largo className="mt-4" disabled={!escolha} onClick={() => escolha && onConfirmar(escolha)}>
        {textoBotao}
      </Botao>
    </div>
  );
}

function Vidente({ opcoes, papeis, onFim }: { opcoes: Jogador[]; papeis: Record<string, Papel>; onFim: () => void }) {
  const [visto, setVisto] = useState<Jogador | null>(null);
  if (!visto)
    return <EscolherAlvo opcoes={opcoes} titulo="Quem você quer investigar?" textoBotao="Olhar na bola de cristal 🔮" onConfirmar={(id) => setVisto(opcoes.find((j) => j.id === id)!)} />;
  const lobo = papeis[visto.id] === "lobisomem";
  return (
    <div className="text-center">
      <p className="animate-pular text-7xl">{lobo ? "🐺" : "😇"}</p>
      <p className="mt-3 font-display text-3xl font-bold">
        {visto.nome} {lobo ? <span className="text-nao">É LOBISOMEM!</span> : <span className="text-sim">não é lobisomem</span>}
      </p>
      <Botao tamanho="xl" largo className="mt-6" onClick={onFim}>
        Entendi, esconder 🙈
      </Botao>
    </div>
  );
}

export default function CidadeDorme() {
  const { jogadores, config, finalizar } = useJogo();
  const revelarPapel = lerExtra(config, "revelarPapel", true);
  const [papeis] = useState(() => distribuir(jogadores));
  const [vivos, setVivos] = useState<string[]>(() => jogadores.map((j) => j.id));
  const [noite, setNoite] = useState(1);
  const [fase, setFase] = useState<Fase>({ tipo: "papeis", indice: 0 });

  const porId = new Map(jogadores.map((j) => [j.id, j]));
  const jogVivos = jogadores.filter((j) => vivos.includes(j.id));

  function checarFim(vivosAgora: string[]): "lobos" | "aldeia" | null {
    const lobos = vivosAgora.filter((id) => papeis[id] === "lobisomem").length;
    if (lobos === 0) return "aldeia";
    if (lobos >= vivosAgora.length - lobos) return "lobos";
    return null;
  }

  function matar(id: string | null, depois: Fase) {
    const novos = id ? vivos.filter((v) => v !== id) : vivos;
    setVivos(novos);
    setFase(depois);
    return novos;
  }

  function encerrar(vencedor: "lobos" | "aldeia") {
    const pontos: Record<string, number> = {};
    for (const j of jogadores) {
      const lobo = papeis[j.id] === "lobisomem";
      if ((vencedor === "lobos") === lobo) pontos[j.id] = 2;
    }
    finalizar({
      pontos,
      manchete: vencedor === "lobos" ? "Os lobisomens dominaram a cidade 🐺" : "A aldeia venceu! 🎉",
      detalhes: [
        "Papéis: " +
          jogadores.map((j) => `${j.nome} ${PAPEIS[papeis[j.id]].emoji}`).join(" · "),
      ],
    });
  }

  const nomePapel = (id: string) => `${PAPEIS[papeis[id]].emoji} ${PAPEIS[papeis[id]].nome}`;

  // 1. Cada um vê seu papel
  if (fase.tipo === "papeis") {
    const j = jogadores[fase.indice];
    const p = PAPEIS[papeis[j.id]];
    const parceiros = papeis[j.id] === "lobisomem" ? jogadores.filter((x) => x.id !== j.id && papeis[x.id] === "lobisomem") : [];
    return (
      <TelaPasseOCelular key={"papel" + j.id} jogador={j} aviso={`Papel ${fase.indice + 1} de ${jogadores.length}. Segredo absoluto!`}>
        <div className="rounded-3xl border-2 p-8 text-center" style={{ borderColor: p.cor, background: p.cor + "1a" }}>
          <p className="animate-pular text-8xl">{p.emoji}</p>
          <p className="mt-3 font-display text-4xl font-bold" style={{ color: p.cor }}>
            {p.nome}
          </p>
          <p className="mt-3">{p.missao}</p>
          {parceiros.length > 0 && <p className="mt-3 font-semibold">Sua matilha: {parceiros.map((x) => x.nome).join(", ")} 🐺</p>}
        </div>
        <Botao
          tamanho="xl"
          largo
          className="mt-6"
          onClick={() => setFase(fase.indice + 1 < jogadores.length ? { tipo: "papeis", indice: fase.indice + 1 } : { tipo: "anoitecer" })}
        >
          Entendi, esconder 🙈
        </Botao>
      </TelaPasseOCelular>
    );
  }

  if (fase.tipo === "anoitecer") {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center text-center">
        <p className="animate-pular text-8xl">🌙</p>
        <h2 className="mt-4 font-display text-4xl font-bold">Noite {noite}</h2>
        <p className="mt-2 text-lg text-apagado">A cidade dorme… O celular vai passar por todo mundo que está vivo.</p>
        <p className="mt-1 text-apagado">Todo mundo toca em alguém, assim ninguém sabe quem tem poder.</p>
        <Botao tamanho="xl" className="mt-8 w-full max-w-sm" onClick={() => setFase({ tipo: "noite", indice: 0, acoes: { votosLobos: {}, protegido: null } })}>
          Começar a noite 🌑
        </Botao>
      </div>
    );
  }

  // 2. Noite: ações secretas
  if (fase.tipo === "noite") {
    const j = jogVivos[fase.indice];
    const papel = papeis[j.id];
    const { acoes } = fase;

    const avancar = (novas: AcoesNoite) => {
      som.clique();
      if (fase.indice + 1 < jogVivos.length) {
        setFase({ tipo: "noite", indice: fase.indice + 1, acoes: novas });
        return;
      }
      const topo = maisVotados(novas.votosLobos);
      const vitima = topo.length ? sortear(topo) : null;
      const morto = vitima && vitima !== novas.protegido ? vitima : null;
      if (morto) som.explosao();
      matar(morto, { tipo: "amanhecer", morto });
    };

    let conteudo;
    if (papel === "lobisomem") {
      const matilha = jogVivos.filter((x) => papeis[x.id] === "lobisomem" && x.id !== j.id);
      const votosParceiros = matilha.filter((m) => acoes.votosLobos[m.id]).map((m) => `${m.nome} → ${porId.get(acoes.votosLobos[m.id])!.nome}`);
      conteudo = (
        <>
          {votosParceiros.length > 0 && <p className="mb-2 text-center text-sm text-apagado">Matilha já votou: {votosParceiros.join(", ")}</p>}
          <EscolherAlvo
            opcoes={jogVivos.filter((x) => papeis[x.id] !== "lobisomem")}
            titulo="🐺 Quem a matilha vai devorar?"
            textoBotao="Atacar 🩸"
            onConfirmar={(alvo) => avancar({ ...acoes, votosLobos: { ...acoes.votosLobos, [j.id]: alvo } })}
          />
        </>
      );
    } else if (papel === "medico") {
      conteudo = <EscolherAlvo opcoes={jogVivos} titulo="🩺 Quem você vai salvar hoje?" textoBotao="Proteger 💉" onConfirmar={(alvo) => avancar({ ...acoes, protegido: alvo })} />;
    } else if (papel === "vidente") {
      conteudo = <Vidente opcoes={jogVivos.filter((x) => x.id !== j.id)} papeis={papeis} onFim={() => avancar(acoes)} />;
    } else {
      conteudo = (
        <EscolherAlvo
          opcoes={jogVivos.filter((x) => x.id !== j.id)}
          titulo="😴 Você está dormindo. Pra disfarçar, toque em quem você acha suspeito:"
          textoBotao="Voltar a dormir 💤"
          onConfirmar={() => avancar(acoes)}
        />
      );
    }

    return (
      <TelaPasseOCelular key={`noite${noite}-${j.id}`} jogador={j} aviso="Shhh… só você pode ver." textoBotao="Sou eu, acordei">
        <p className="mb-3 text-center text-sm font-semibold uppercase tracking-widest text-apagado">
          Noite {noite} · {nomePapel(j.id)}
        </p>
        {conteudo}
      </TelaPasseOCelular>
    );
  }

  // 3. Dia
  if (fase.tipo === "amanhecer") {
    const morto = fase.morto ? porId.get(fase.morto)! : null;
    const fim = checarFim(vivos);
    return (
      <div className="text-center">
        <p className="animate-pular text-8xl">☀️</p>
        <h2 className="mt-3 font-display text-3xl font-bold">A cidade acorda…</h2>
        {morto ? (
          <div className="mt-5 animate-surgir rounded-2xl border border-nao/50 bg-nao/10 p-5">
            <p className="text-5xl">💀</p>
            <p className="mt-2 font-display text-2xl font-bold">{morto.nome} foi devorado(a) essa noite</p>
            {revelarPapel && <p className="mt-1 text-apagado">Era {nomePapel(morto.id)}</p>}
          </div>
        ) : (
          <div className="mt-5 animate-surgir rounded-2xl border border-sim/50 bg-sim/10 p-5">
            <p className="text-5xl">🙌</p>
            <p className="mt-2 font-display text-2xl font-bold">Ninguém morreu essa noite!</p>
            <p className="mt-1 text-apagado">O médico foi brabo (ou os lobos erraram).</p>
          </div>
        )}
        <Botao tamanho="xl" largo className="mt-8" onClick={() => (fim ? setFase({ tipo: "fim", vencedor: fim }) : setFase({ tipo: "debate" }))}>
          {fim ? "Ver o fim 🏁" : "Hora do debate 🗣️"}
        </Botao>
      </div>
    );
  }

  if (fase.tipo === "debate") {
    return (
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold">Debate do dia {noite}</h2>
        <p className="mt-2 text-apagado">Quem é lobisomem? Acusem, se defendam, mintam com convicção.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {jogVivos.map((j) => (
            <span key={j.id} className="flex items-center gap-1.5 rounded-full bg-painel px-2.5 py-1 text-sm font-semibold">
              <Avatar jogador={j} tamanho={20} /> {j.nome}
            </span>
          ))}
        </div>
        <Timer key={"debate" + noite} segundos={config.tempo} tamanho="lg" controles className="mt-6" onFim={() => setFase({ tipo: "votacao" })} />
        <Botao tamanho="xl" largo className="mt-8" onClick={() => setFase({ tipo: "votacao" })}>
          Votar agora 🗳️
        </Botao>
      </div>
    );
  }

  if (fase.tipo === "votacao") {
    return (
      <Votacao
        eleitores={jogVivos}
        opcoes={[...jogVivos.map((j) => ({ id: j.id, rotulo: j.nome, jogador: j })), { id: NINGUEM, rotulo: "🤷 Ninguém hoje" }]}
        pergunta="Quem a cidade deve eliminar?"
        permitirVotoProprio={false}
        onFim={(v) => {
          const topo = maisVotados(v);
          const alvo = topo.length === 1 && topo[0] !== NINGUEM ? topo[0] : null;
          if (alvo) som.erro();
          matar(alvo, { tipo: "linchamento", alvo });
        }}
      />
    );
  }

  if (fase.tipo === "linchamento") {
    const alvo = fase.alvo ? porId.get(fase.alvo)! : null;
    const fim = checarFim(vivos);
    return (
      <div className="text-center">
        {alvo ? (
          <>
            <p className="animate-explodir text-7xl">⚖️</p>
            <h2 className="mt-3 font-display text-3xl font-bold">A cidade eliminou {alvo.nome}</h2>
            {revelarPapel && (
              <p className={cn("mt-2 text-xl font-semibold", papeis[alvo.id] === "lobisomem" ? "text-sim" : "text-nao")}>
                Era {nomePapel(alvo.id)}
                {papeis[alvo.id] === "lobisomem" ? " 🎯" : " 😬"}
              </p>
            )}
          </>
        ) : (
          <>
            <p className="text-7xl">🤷</p>
            <h2 className="mt-3 font-display text-3xl font-bold">Ninguém foi eliminado</h2>
            <p className="mt-2 text-apagado">Empate ou piedade. Os lobos agradecem.</p>
          </>
        )}
        <Botao
          tamanho="xl"
          largo
          className="mt-8"
          onClick={() => {
            if (fim) return setFase({ tipo: "fim", vencedor: fim });
            setNoite((n) => n + 1);
            setFase({ tipo: "anoitecer" });
          }}
        >
          {fim ? "Ver o fim 🏁" : "Cai a noite 🌙"}
        </Botao>
      </div>
    );
  }

  const lobos = jogadores.filter((j) => papeis[j.id] === "lobisomem");
  return (
    <div className="text-center">
      <p className="animate-explodir text-8xl">{fase.vencedor === "lobos" ? "🐺" : "🏘️"}</p>
      <h2 className="mt-3 font-display text-4xl font-bold">{fase.vencedor === "lobos" ? "Os lobos venceram!" : "A aldeia venceu!"}</h2>
      <p className="mt-2 text-apagado">Lobisomens: {lobos.map((l) => l.nome).join(", ")}</p>
      <ul className="mt-5 space-y-1.5 text-left">
        {jogadores.map((j) => (
          <li key={j.id} className={cn("flex items-center gap-2 rounded-xl bg-painel p-2.5", !vivos.includes(j.id) && "opacity-60")}>
            <Avatar jogador={j} tamanho={28} />
            <span className="flex-1 font-semibold">
              {j.nome} {!vivos.includes(j.id) && "💀"}
            </span>
            <span>{nomePapel(j.id)}</span>
          </li>
        ))}
      </ul>
      <Botao tamanho="xl" largo className="mt-6" onClick={() => encerrar(fase.vencedor)}>
        Ver pontos 🏆
      </Botao>
    </div>
  );
}
