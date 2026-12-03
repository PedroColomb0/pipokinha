import { categoriasStop } from "@/data/stop";
import type { JogoInfo } from "./tipos";

/**
 * Metadados de todos os jogos (sem os componentes), pra sidebar, listas
 * e rotas estáticas. O `registry.ts` junta isso com o componente de cada jogo.
 */
export const catalogo: JogoInfo[] = [
  {
    id: "sem-filtro",
    nome: "Sem Filtro",
    emoji: "🃏",
    cor: "#f43f5e",
    descricao: "Complete a frase com a carta mais absurda da sua mão.",
    regras: [
      "Cada um recebe 7 cartas-resposta.",
      "A cada rodada um juiz lê a frase com lacuna.",
      "Passando o celular, cada um escolhe uma carta em segredo.",
      "O juiz vê as respostas embaralhadas e escolhe a mais engraçada: +1 ponto pra quem jogou.",
    ],
    minJogadores: 3,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 8, min: 1, max: 40 },
      nivel: true,
    },
  },
  {
    id: "mais-provavel",
    nome: "Quem é Mais Provável",
    emoji: "👉",
    cor: "#3b82f6",
    descricao: "Votação secreta pra descobrir o que o grupo pensa de você.",
    regras: [
      "Aparece um \"Quem é mais provável de…\".",
      "Todo mundo vota em segredo passando o celular.",
      "Revela o ranking. Quem votou no mais votado ganha +1 (leu a mente do grupo).",
    ],
    minJogadores: 3,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 10, min: 1, max: 50 },
      nivel: true,
      extras: [
        {
          tipo: "toggle",
          chave: "votoProprio",
          rotulo: "Pode votar em si mesmo",
          padrao: true,
        },
      ],
    },
  },
  {
    id: "eu-nunca",
    nome: "Eu Nunca",
    emoji: "🙊",
    cor: "#d946ef",
    descricao: "Confesse o que já fez. Cada confissão custa uma vida.",
    regras: [
      "Aparece uma frase \"Eu nunca…\".",
      "Quem JÁ fez toca no próprio nome (sem mentir, hein).",
      "Cada \"já fiz\" custa uma vida. Quem terminar com mais vidas ganha ponto.",
    ],
    minJogadores: 2,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 15, min: 3, max: 60, rotulo: "Frases" },
      nivel: true,
      extras: [
        { tipo: "numero", chave: "vidas", rotulo: "Vidas (dedos)", padrao: 5, min: 1, max: 10 },
        {
          tipo: "toggle",
          chave: "gole",
          rotulo: "Modo gole",
          descricao: "Mostra \"quem já fez, bebe um gole\". Bebam com moderação 💧",
          padrao: false,
        },
      ],
    },
  },
  {
    id: "verdade-desafio",
    nome: "Verdade ou Desafio",
    emoji: "😈",
    cor: "#ef4444",
    descricao: "O clássico. Fugir tem preço.",
    regras: [
      "O app sorteia quem joga.",
      "A pessoa escolhe verdade ou desafio.",
      "Cumpriu: +1 ponto. Pulou: -1 ponto.",
    ],
    minJogadores: 2,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 12, min: 1, max: 60 },
      nivel: true,
    },
  },
  {
    id: "quiz",
    nome: "Quiz da Pipokinha",
    emoji: "🧠",
    cor: "#22c55e",
    descricao: "Gira a roleta de categorias e prova que estudou.",
    regras: [
      "Na sua vez, gira a roleta de categorias.",
      "Responde a pergunta antes do tempo acabar.",
      "Acertou: +1 ponto. Ganha quem chegar primeiro na meta.",
    ],
    minJogadores: 1,
    maxJogadores: 20,
    configs: {
      tempo: { padrao: 20, opcoes: [10, 15, 20, 30, 45], rotulo: "Tempo por pergunta" },
      extras: [
        { tipo: "numero", chave: "meta", rotulo: "Pontos pra vencer", padrao: 5, min: 1, max: 20 },
      ],
    },
  },
  {
    id: "impostor",
    nome: "O Impostor",
    emoji: "🕵️",
    cor: "#64748b",
    descricao: "Todo mundo sabe a palavra secreta. Menos um.",
    regras: [
      "Passando o celular, cada um vê a palavra secreta. O impostor só vê que é o impostor.",
      "Discutam fazendo perguntas sem entregar a palavra.",
      "No fim, votação secreta. Se o impostor escapar ou adivinhar a palavra, ele ganha +2.",
      "Se pegarem o impostor e ele errar a palavra, todo o resto ganha +1.",
    ],
    minJogadores: 3,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 3, min: 1, max: 20 },
      tempo: { padrao: 180, opcoes: [60, 120, 180, 300, 420], rotulo: "Tempo de discussão" },
      nivel: true,
      extras: [
        {
          tipo: "numero",
          chave: "impostores",
          rotulo: "Impostores",
          descricao: "Com muita gente, 2 impostores fica mais divertido",
          padrao: 1,
          min: 1,
          max: 3,
        },
        {
          tipo: "toggle",
          chave: "dica",
          rotulo: "Impostor vê a categoria",
          descricao: "Ajuda o impostor a disfarçar",
          padrao: true,
        },
      ],
    },
  },
  {
    id: "cidade-dorme",
    nome: "Cidade Dorme",
    emoji: "🐺",
    cor: "#7c3aed",
    descricao: "Lobisomens, médico e vidente. O app narra tudo.",
    regras: [
      "Cada um vê seu papel em segredo: lobisomem, médico, vidente ou aldeão.",
      "À noite, o celular passa por todos: cada um faz sua ação escondido.",
      "De dia, o app conta quem morreu, vocês discutem e votam em quem eliminar.",
      "Aldeia vence se eliminar todos os lobos. Lobos vencem se ficarem em igual número. Vencedores: +2.",
    ],
    minJogadores: 5,
    maxJogadores: 20,
    configs: {
      tempo: { padrao: 180, opcoes: [60, 120, 180, 300, 420], rotulo: "Tempo de discussão" },
      extras: [
        {
          tipo: "toggle",
          chave: "revelarPapel",
          rotulo: "Revelar papel de quem morre",
          padrao: true,
        },
      ],
    },
  },
  {
    id: "mimica",
    nome: "Mímica",
    emoji: "🎭",
    cor: "#f59e0b",
    descricao: "Sem falar nada. Nem um pio.",
    regras: [
      "Jogo em times. Um do time faz a mímica, o resto adivinha.",
      "Só quem faz a mímica vê a palavra.",
      "Acertou: +1 pro time. Pode pular quantas vezes quiser.",
      "Cada ponto do time vai pra todos os integrantes.",
    ],
    minJogadores: 4,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 3, min: 1, max: 15, rotulo: "Voltas", descricao: "Cada time joga uma vez por volta" },
      tempo: { padrao: 60, opcoes: [30, 45, 60, 90, 120], rotulo: "Tempo por vez" },
      nivel: true,
      times: "obrigatorio",
    },
  },
  {
    id: "stop",
    nome: "Stop / Adedonha",
    emoji: "✍️",
    cor: "#06b6d4",
    descricao: "Sorteia a letra e corre pro papel.",
    regras: [
      "Cada um precisa de papel e caneta.",
      "O app sorteia a letra e liga o timer.",
      "Preencha uma palavra pra cada categoria. Quem terminar grita STOP!",
      "Contagem: 10 pontos resposta única, 5 repetida. No placar geral: 1º +3, 2º +2, 3º +1.",
    ],
    minJogadores: 2,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 3, min: 1, max: 15 },
      tempo: { padrao: 90, opcoes: [45, 60, 90, 120, 180], rotulo: "Tempo por rodada" },
      extras: [
        {
          tipo: "multi",
          chave: "categorias",
          rotulo: "Categorias",
          opcoes: categoriasStop,
          padrao: categoriasStop.slice(0, 8),
          minimo: 3,
          permitirNovo: true,
        },
      ],
    },
  },
  {
    id: "batata-quente",
    nome: "Batata Quente",
    emoji: "💣",
    cor: "#f97316",
    descricao: "Fala um item do tema e passa. Vai explodir na mão de alguém.",
    regras: [
      "Aparece um tema. Quem está com o celular fala um item e passa pro próximo.",
      "Não pode repetir nem travar!",
      "O tempo é secreto e aleatório. Quem estiver com o celular quando explodir perde 1 ponto.",
    ],
    minJogadores: 2,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 5, min: 1, max: 30 },
      nivel: true,
      extras: [
        { tipo: "numero", chave: "tempoMin", rotulo: "Tempo mínimo", padrao: 15, min: 5, max: 60, passo: 5, sufixo: "s" },
        { tipo: "numero", chave: "tempoMax", rotulo: "Tempo máximo", padrao: 45, min: 10, max: 120, passo: 5, sufixo: "s" },
      ],
    },
  },
  {
    id: "duas-verdades",
    nome: "Duas Verdades e Uma Mentira",
    emoji: "🤥",
    cor: "#ec4899",
    descricao: "Três fatos sobre você. Um é mentira. Será que te conhecem?",
    regras: [
      "Na sua vez, digite 3 frases sobre você em segredo e marque qual é a mentira.",
      "Os outros votam em segredo em qual é a mentira.",
      "Quem acertar ganha +1. Você ganha +1 por cada um que errou.",
    ],
    minJogadores: 3,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 1, min: 1, max: 5, rotulo: "Voltas", descricao: "Cada um é o autor uma vez por volta" },
    },
  },
  {
    id: "quem-sou-eu",
    nome: "Quem Sou Eu?",
    emoji: "🤔",
    cor: "#14b8a6",
    descricao: "Celular na testa. A galera dá as dicas.",
    regras: [
      "Na sua vez, coloque o celular na testa com a tela virada pra galera.",
      "O grupo dá dicas sem falar o nome.",
      "A galera aperta Acertou ou Passou. Cada acerto vale +1.",
    ],
    minJogadores: 2,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 1, min: 1, max: 5, rotulo: "Voltas", descricao: "Cada um joga uma vez por volta" },
      tempo: { padrao: 60, opcoes: [30, 45, 60, 90, 120], rotulo: "Tempo por vez" },
      nivel: true,
    },
  },
  {
    id: "palavra-proibida",
    nome: "Palavra Proibida",
    emoji: "🚫",
    cor: "#a855f7",
    descricao: "Descreva a palavra sem usar as 4 proibidas.",
    regras: [
      "Jogo em times. Um descreve, o time adivinha.",
      "Não pode falar as 4 palavras proibidas da carta (nem partes delas).",
      "O outro time fiscaliza: falou proibida, aperta a BUZINA (-1).",
      "Acertou: +1. Pular não tira ponto.",
    ],
    minJogadores: 4,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 3, min: 1, max: 15, rotulo: "Voltas", descricao: "Cada time joga uma vez por volta" },
      tempo: { padrao: 60, opcoes: [45, 60, 90, 120], rotulo: "Tempo por vez" },
      nivel: true,
      times: "obrigatorio",
    },
  },
  {
    id: "roleta",
    nome: "Roleta da Pipokinha",
    emoji: "🎡",
    cor: "#eab308",
    descricao: "Gira a roleta: castigo ou prêmio?",
    regras: [
      "O app escolhe quem gira.",
      "Gira a roleta e cumpre o que cair.",
      "Alguns prêmios e castigos mexem nos pontos.",
    ],
    minJogadores: 2,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 10, min: 1, max: 50 },
      nivel: true,
    },
  },
  {
    id: "voce-prefere",
    nome: "Você Prefere",
    emoji: "⚖️",
    cor: "#10b981",
    descricao: "Dois dilemas. Escolha um e defenda.",
    regras: [
      "Aparecem duas opções. Todo mundo vota.",
      "O app mostra a divisão em %.",
      "Quem ficou em minoria tem 30s pra defender a escolha.",
      "Se convencer a galera, cada um da minoria ganha +2.",
    ],
    minJogadores: 2,
    maxJogadores: 20,
    configs: {
      rodadas: { padrao: 10, min: 1, max: 50 },
      nivel: true,
      extras: [
        {
          tipo: "toggle",
          chave: "secreta",
          rotulo: "Votação secreta",
          descricao: "Passando o celular. Desligado: cada um marca na hora, mais rápido.",
          padrao: false,
        },
      ],
    },
  },
];

export function buscarInfo(id: string) {
  return catalogo.find((j) => j.id === id);
}
