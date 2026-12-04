import type { Time } from "@/components/jogo/contexto";
import type { Jogador } from "@/lib/store";
import type { Equipe } from "./TurnosCronometrados";

export function equipesDeTimes(times: Time[]): Equipe[] {
  return times.map((t) => ({ id: t.id, nome: t.nome, emoji: t.emoji, cor: t.cor, membros: t.jogadores }));
}

export function equipesIndividuais(jogadores: Jogador[]): Equipe[] {
  return jogadores.map((j) => ({ id: j.id, nome: j.nome, emoji: "🙋", cor: j.cor, membros: [j] }));
}
