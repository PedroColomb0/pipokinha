export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function embaralhar<T>(lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function sortear<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

export function aleatorioEntre(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export function gerarId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/**
 * Baralho que nunca repete até acabar: quando acaba, embaralha de novo.
 */
export class Baralho<T> {
  private pilha: T[];
  constructor(private readonly itens: readonly T[]) {
    this.pilha = embaralhar(itens);
  }
  comprar(): T {
    if (this.pilha.length === 0) this.pilha = embaralhar(this.itens);
    return this.pilha.pop() as T;
  }
  comprarVarios(n: number): T[] {
    return Array.from({ length: n }, () => this.comprar());
  }
}

export function formatarTempo(segundos: number) {
  const s = Math.max(0, Math.ceil(segundos));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m}:${String(r).padStart(2, "0")}` : String(r);
}

export function plural(n: number, singular: string, pluralTxt?: string) {
  return `${n} ${n === 1 ? singular : (pluralTxt ?? singular + "s")}`;
}

/** Soma vários mapas de pontos */
export function somarPontos(...mapas: Record<string, number>[]) {
  const total: Record<string, number> = {};
  for (const m of mapas) {
    for (const [id, p] of Object.entries(m)) total[id] = (total[id] ?? 0) + p;
  }
  return total;
}

/** Conta votos e devolve [opcaoId, quantidade] ordenado do mais votado pro menos */
export function contarVotos(votos: Record<string, string>) {
  const contagem: Record<string, number> = {};
  for (const opcao of Object.values(votos)) contagem[opcao] = (contagem[opcao] ?? 0) + 1;
  return Object.entries(contagem).sort((a, b) => b[1] - a[1]);
}

/** Ids empatados no topo de uma contagem */
export function maisVotados(votos: Record<string, string>) {
  const ranking = contarVotos(votos);
  if (ranking.length === 0) return [];
  const max = ranking[0][1];
  return ranking.filter(([, n]) => n === max).map(([id]) => id);
}
