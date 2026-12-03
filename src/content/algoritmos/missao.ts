import type { AiMission, MissionParams, MissionRng, MissionTestCase } from '../types';

/*
 * MISSÃO COM IA — Algoritmos e Estruturas de Dados: "Escalonador de tarefas".
 * Missão de CÓDIGO: o aluno entrega `agendar(tarefas)` em JS; o app roda contra testes ocultos
 * gerados pela semente. O teste "grande" tem dezenas de milhares de tarefas com a fila de pendentes
 * enorme: a solução que varre a fila a cada escolha (O(n²)) estoura o tempo do Worker, e a heap
 * (O(n log n)) passa com folga. `slowReference` (varredura correta) prova isso no validador.
 */

const num = (p: MissionParams, k: string) => p[k] as number;

type Tarefa = [number, number, number, number]; // [id, chegada, duracao, prioridade]

/* ------------------------------------------------------------------ */
/* Oráculo (TS): heap binária genérica, independente da referência JS   */
/* ------------------------------------------------------------------ */

class Heap<T> {
  private a: T[] = [];
  constructor(private readonly menor: (x: T, y: T) => boolean) {}
  get size() { return this.a.length; }
  push(v: T) {
    const a = this.a;
    a.push(v);
    let i = a.length - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (!this.menor(a[i], a[up])) break;
      [a[i], a[up]] = [a[up], a[i]];
      i = up;
    }
  }
  pop(): T {
    const a = this.a;
    const top = a[0];
    const last = a.pop() as T;
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && this.menor(a[l], a[m])) m = l;
        if (r < a.length && this.menor(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

/** Ordem de urgência da semente: menor chave = roda antes. Id é sempre o último desempate. */
function chaveDe(p: MissionParams, t: Tarefa): number[] {
  const s = num(p, 'prioSinal');
  return p.desempate === 'curta' ? [s * t[3], t[2], t[1], t[0]] : [s * t[3], t[1], t[0]];
}

function antes(p: MissionParams, a: Tarefa, b: Tarefa): boolean {
  const x = chaveDe(p, a);
  const y = chaveDe(p, b);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return false;
}

/** Oráculo: lista `[id, inicio]` na ordem de execução. */
function agendar(p: MissionParams, tarefas: Tarefa[]): number[][] {
  const ts = [...tarefas].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const heap = new Heap<Tarefa>((a, b) => antes(p, a, b));
  const out: number[][] = [];
  let i = 0;
  let t = 0;
  while (i < ts.length || heap.size > 0) {
    if (heap.size === 0 && t < ts[i][1]) t = ts[i][1];
    while (i < ts.length && ts[i][1] <= t) heap.push(ts[i++]);
    const x = heap.pop();
    out.push([x[0], t]);
    t += x[2];
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Geradores de testes                                                  */
/* ------------------------------------------------------------------ */

type Faixa = { n: number; chegadaMax: number; durMin: number; durMax: number; prioMin: number; prioMax: number; base?: number };

/** Tarefas aleatórias com ids únicos embaralhados (a entrada NÃO vem ordenada por chegada). */
function tarefasAleatorias(rng: MissionRng, f: Faixa): Tarefa[] {
  const ids = rng.shuffle(Array.from({ length: f.n }, (_, i) => i + 1));
  return ids.map((id) => [id, (f.base ?? 0) + rng.int(0, f.chegadaMax), rng.int(f.durMin, f.durMax), rng.int(f.prioMin, f.prioMax)] as Tarefa);
}

const exemploDe = (rng: MissionRng): Tarefa[] => {
  // 5 tarefas: uma chega no meio de outra, duas empatam na prioridade e há uma pausa no fim.
  const prios = rng.shuffle([1, 2, 2, 3, 4]);
  const ids = rng.shuffle([1, 2, 3, 4, 5]);
  return [
    [ids[0], 0, 4, prios[0]],
    [ids[1], 1, 3, prios[1]],
    [ids[2], 2, 2, prios[2]],
    [ids[3], 3, 5, prios[3]],
    [ids[4], 30, 2, prios[4]],
  ];
};

export const mission: AiMission = {
  id: 'algoritmos-missao',
  title: 'Missão com IA: escalonador de tarefas',
  summary: 'Escolha a estrutura certa, peça à IA um escalonador de tarefas por prioridade e confira se ele aguenta dezenas de milhares de tarefas.',
  minutes: 45,
  passPercent: 70,

  params: {
    generate: (rng) => {
      const prio = rng.pick(['menor', 'maior']);
      const desempate = rng.pick(['chegada', 'curta']);
      const prioSinal = prio === 'menor' ? 1 : -1;
      const maxN = rng.pick([80000, 100000, 120000]);
      const agingA = rng.pick([5, 10, 20]);
      const kTrab = rng.pick([2, 3]);
      const p: MissionParams = {
        prio,
        prioSinal,
        prioChave: prio,
        prioTexto: prio === 'menor' ? 'o **menor** número é o mais urgente (prioridade 1 passa na frente da 5)' : 'o **maior** número é o mais urgente (prioridade 5 passa na frente da 1)',
        prioCmp: prio === 'menor' ? '<' : '>',
        desempate,
        desempTexto: desempate === 'chegada'
          ? 'quem chegou primeiro (menor `chegada`)'
          : 'a tarefa mais curta (menor `duracao`) e, se ainda empatar, quem chegou primeiro',
        desempChave: desempate === 'chegada' ? 'chegou primeiro' : 'mais curta',
        desempAlt: desempate === 'chegada' ? 'menor chegada' : 'menor duracao',
        chaveJs: desempate === 'chegada' ? '[S * t[3], t[1], t[0]]' : '[S * t[3], t[2], t[1], t[0]]',
        // Referências em Python/Java/C#: a mesma chave de urgência (o desempate pela duração vira 0 quando não vale).
        desempPy: desempate === 'curta' ? 'x[2]' : '0',
        desempCs: desempate === 'curta' ? 'x.Duracao' : '0',
        ordemJava:
          desempate === 'curta'
            ? 'Comparator.comparingInt((Tarefa x) -> S * x.prioridade()).thenComparingInt(Tarefa::duracao).thenComparingInt(Tarefa::chegada).thenComparingInt(Tarefa::id)'
            : 'Comparator.comparingInt((Tarefa x) -> S * x.prioridade()).thenComparingInt(Tarefa::chegada).thenComparingInt(Tarefa::id)',
        maxN,
        bilhoes: (maxN * maxN) / 2 / 1e9,
        agingA,
        kTrab,
      };
      // Exemplo do planejamento (resolvido à mão pelo aluno).
      const ex = exemploDe(rng);
      p.exCodigo = `agendar([${ex.map((t) => `[${t.join(', ')}]`).join(', ')}])`;
      p.exOrdem = agendar(p, ex).map((r) => r[0]).join(' ');
      p.exOrdemVirgula = agendar(p, ex).map((r) => r[0]).join(',');
      p.exOrdemVirgulaEsp = agendar(p, ex).map((r) => r[0]).join(', ');
      // Curva "k trabalhadores": n tarefas iguais, todas em t = 0.
      p.tkN = rng.int(7, 14);
      p.tkD = rng.pick([3, 4, 5, 6]);
      // Curva "stream".
      p.stL = rng.pick([1200, 1500, 2000]);
      p.stM = rng.pick([900, 1000, 1100]);
      p.stH = rng.pick([2, 3, 4]);
      // Curva "envelhecimento": duas tarefas para calcular a chave estática.
      p.agP = rng.int(2, 9);
      p.agC = rng.int(10, 60);
      return p;
    },
    shown: [
      { key: 'prioTexto', label: 'Urgência', format: '{prioTexto}' },
      { key: 'desempTexto', label: 'Desempate (mesma prioridade)', format: '{desempTexto}' },
      { key: 'maxN', label: 'Limite de tarefas na entrada', format: '{maxN|n}' },
    ],
  },

  brief: [
    'Um servidor de jobs tem **um único worker**, que executa uma tarefa por vez, sem interrupção. Escreva `agendar(tarefas)`, que devolve em que ordem e em que instante cada tarefa começa.',
    '**Entrada:** `tarefas` é uma lista, **sem ordem garantida**, de `[id, chegada, duracao, prioridade]` (tudo inteiro). `id` é único e ≥ 1; `chegada` ≥ 0 (pode chegar a 10⁹); `duracao` ≥ 1; `prioridade` pode ser negativa ou zero. A lista tem até {maxN|n} tarefas e pode estar vazia.',
    '**Regra 1 — quem roda:** toda vez que o worker fica livre no instante `t`, ele escolhe, entre as tarefas com `chegada <= t`, a mais urgente: {prioTexto}.',
    '**Regra 2 — empate:** com a mesma prioridade, vence {desempTexto}. Se ainda empatar, vence o menor `id`.',
    '**Regra 3 — pausa:** se não há tarefa pronta, o worker espera até a próxima chegada. A tarefa que começa em `t` termina em `t + duracao`, e o worker começa a próxima nesse instante. O primeiro instante é `0`.',
    '**Saída:** uma lista de `[id, inicio]` na ordem de execução, com todas as tarefas. Lista vazia devolve `[]`. A função **não pode alterar** a lista recebida.',
  ],
  deliverable: 'O código {{js=JavaScript da função `agendar` | py=Python da função `agendar` | java=Java do método `agendar` | cs=C# do método `Agendar`}}, que o app roda contra testes ocultos (bordas, empates e uma entrada enorme com tempo limite).',

  plan: {
    intro: 'Antes de abrir a IA, decida como vai pedir: que estrutura guarda as tarefas prontas, qual é o custo de cada abordagem e quais casos de borda você vai cobrar.',
    questions: (p) => {
      const maxN = num(p, 'maxN');
      return [
        {
          type: 'numeric',
          prompt: `Uma versão simples escolhe a próxima tarefa **varrendo toda a fila de pendentes**. Com o pior caso de ${maxN.toLocaleString('pt-BR')} tarefas pendentes, o total de comparações é da ordem de n²/2. Quantos **bilhões** de comparações?`,
          answer: num(p, 'bilhoes'),
          tolerancePercent: 5,
          unit: 'bilhões',
          explanation: `${maxN.toLocaleString('pt-BR')}² ÷ 2 = ${(maxN * maxN / 2).toLocaleString('pt-BR')}, ou ${num(p, 'bilhoes').toLocaleString('pt-BR')} bilhões. {{js=Em JavaScript | py=Em Python | java=Em Java | cs=Em C#}} isso são vários segundos: o teste grande da missão usa exatamente essa escala para pegar a varredura.`,
        },
        {
          type: 'mcq',
          prompt: 'Que estrutura mantém as tarefas **prontas** de modo que "pegar a mais urgente" e "inserir uma nova" custem O(log n)?',
          options: [
            'Uma heap (fila de prioridade) com a regra de urgência e desempate como comparador',
            'Um array que é reordenado por `sort` a cada tarefa que chega',
            'Uma lista encadeada percorrida do início até achar a mais urgente',
            'Um objeto (tabela hash) indexado pela prioridade, sem ordem interna',
          ],
          answer: 0,
          explanation: 'A heap dá o mínimo em O(1) e remove/insere em O(log n). Reordenar a cada chegada custa O(n log n) por tarefa; a lista encadeada e a varredura custam O(n) por escolha; a tabela hash não sabe quem é o "menor".',
        },
        {
          type: 'output',
          prompt: 'Resolva **à mão** com as regras da sua missão. Digite só os `id`s na ordem de execução, separados por espaço.',
          code: String(p.exCodigo),
          answer: String(p.exOrdem),
          accept: [String(p.exOrdemVirgula), String(p.exOrdemVirgulaEsp)],
          explanation: `Ordem: ${p.exOrdem}. Lembre que a escolha só vê tarefas com chegada ≤ t, que a prioridade segue "${p.prioChave} número = mais urgente" e que há uma pausa antes da última tarefa. Guarde este exemplo: é um bom teste para pedir à IA.`,
        },
        {
          type: 'multi',
          prompt: 'Quais casos as regras tratam de forma **especial** e merecem teste?',
          options: [
            'Lista vazia',
            'Pausa do worker até a próxima chegada, com tempos de até 10⁹',
            'Tarefas com a mesma prioridade (desempate) e até tudo igual, menos o `id`',
            'Tarefa que chega exatamente no instante em que a anterior termina',
            'Ids em ordem crescente na entrada',
            'Mais de 100 tarefas no total',
          ],
          answers: [0, 1, 2, 3],
          explanation: 'Vazia, pausa, empate e a chegada "no limite" mudam o resultado. A entrada não tem ordem garantida (então ids crescentes não são um caso especial), e o tamanho só vira problema com dezenas de milhares de tarefas, não com 100.',
        },
        {
          type: 'mcq',
          prompt: 'O worker está livre e **nenhuma** tarefa está pronta; a próxima chega daqui a 800 milhões de unidades. O que o código deve fazer?',
          options: [
            'Pular o relógio direto para o instante da próxima chegada',
            'Somar 1 ao relógio num laço até alguém chegar',
            'Devolver a lista que já tem e ignorar o resto',
            'Lançar um erro, porque a lista está inconsistente',
          ],
          answer: 0,
          explanation: 'Avançar de 1 em 1 faria centenas de milhões de voltas à toa. O relógio pula para a próxima chegada (a menor `chegada` ainda não vista, por isso é bom ordenar uma vez por `chegada`).',
        },
      ];
    },
  },

  prompt: {
    intro: 'Agora a IA entra. Escreva o pedido com os números e as regras da sua semente. Em vez de só pedir o código, peça que ela **diga a complexidade** de cada passo, proponha testes (inclusive um com dezenas de milhares de tarefas) e explique por que escolheu a estrutura.',
    placeholder: 'Ex.: Quero em {{js=JavaScript a função agendar(tarefas) | py=Python a função agendar(tarefas) | java=Java o método agendar(tarefas) | cs=C# o método Agendar(tarefas)}} para um worker único… A urgência segue… O desempate é… Quero que use uma heap e explique o custo; não altere a entrada; proponha testes de borda e um com 100.000 tarefas…',
    minChars: 240,
    checks: [
      { label: 'Cita o nome da função (agendar)', anyOf: ['agendar'] },
      { label: 'Diz qual número é mais urgente (o {prioChave})', anyOf: ['{prioChave} número', '{prioChave} numero', '{prioChave} valor', '{prioChave} prioridade', '{prioChave} é mais urgente', '{prioChave} = mais urgente', '{prioChave} eh mais urgente'] },
      { label: 'Diz o desempate ({desempChave})', anyOf: ['{desempChave}', '{desempAlt}'] },
      { label: 'Cita o limite de tarefas ({maxN|n})', anyOf: ['{maxN}'] },
      { label: 'Pede uma estrutura adequada ou a complexidade (heap, fila de prioridade, O(n log n))', anyOf: ['heap', 'fila de prioridade', 'priority queue', 'n log n'] },
      { label: 'Exige não alterar a entrada', anyOf: ['não altere', 'nao altere', 'não modifique', 'nao modifique', 'não mute', 'nao mute', 'sem alterar', 'sem modificar', 'cópia', 'copia', 'imutável', 'imutavel'] },
      { label: 'Pede testes ou casos de borda', anyOf: ['teste', 'caso de borda', 'casos de borda', 'casos limite'] },
    ],
    rubric: [
      { criterion: 'Descreve entrada e saída com os tipos e o formato de `[id, inicio]`' },
      { criterion: 'Escreve as três regras (quem roda, empate, pausa) sem ambiguidade' },
      { criterion: 'Pede a complexidade esperada e pergunta por que a estrutura foi escolhida', hint: 'Ex.: "O(n log n) e explique a heap".' },
      { criterion: 'Cobra casos de borda e um teste grande' },
      { criterion: 'Pede para a IA perguntar o que estiver ambíguo antes de codar' },
    ],
  },

  result: {
    kind: 'code',
    functionName: { javascript: 'agendar', python: 'agendar', java: 'agendar', csharp: 'Agendar' },
    signature: {
      javascript: 'agendar(tarefas)',
      python: 'agendar(tarefas: list[list[int]]) -> list[list[int]]',
      java: 'static List<Execucao> agendar(List<Tarefa> tarefas)',
      csharp: 'static List<(int Id, long Inicio)> Agendar(List<Tarefa> tarefas)',
    },
    starter: {
      javascript: [
        '// Cole aqui o código final, em JavaScript puro.',
        'function agendar(tarefas) {',
        '  const saida = [];',
        '  // ...',
        '  return saida;',
        '}',
      ].join('\n'),
      python: [
        '# Cole aqui o código final, em Python. Cada tarefa é [id, chegada, duracao, prioridade].',
        'def agendar(tarefas):',
        '    saida = []  # [id, inicio] na ordem de execução',
        '    # ...',
        '    return saida',
      ].join('\n'),
      java: [
        '// Cole aqui o método final, em Java. O esqueleto já define:',
        '//   record Tarefa(int id, int chegada, int duracao, int prioridade)',
        '//   record Execucao(int id, long inicio)',
        'static List<Execucao> agendar(List<Tarefa> tarefas) {',
        '    List<Execucao> saida = new ArrayList<>();',
        '    // ...',
        '    return saida;',
        '}',
      ].join('\n'),
      csharp: [
        '// Cole aqui o método final, em C#. O esqueleto já define:',
        '//   record Tarefa(int Id, int Chegada, int Duracao, int Prioridade)',
        'static List<(int Id, long Inicio)> Agendar(List<Tarefa> tarefas)',
        '{',
        '    var saida = new List<(int Id, long Inicio)>();',
        '    // ...',
        '    return saida;',
        '}',
      ].join('\n'),
    },
    local: {
      input: ['uma linha com `n`, o número de tarefas;', '`n` linhas `id chegada duracao prioridade` (inteiros separados por espaço), fora de ordem.'],
      output: ['os pares `id:inicio` na ordem de execução, separados por espaço (ex.: `3:0 1:4 2:7`); sem tarefas: `-`.'],
      encodeCase: (_p, args) => {
        const ts = args[0] as Tarefa[];
        return [String(ts.length), ...ts.map((t) => t.join(' '))];
      },
      encodeResult: (_p, result) => {
        const r = (result ?? []) as number[][];
        return r.length === 0 ? '-' : r.map((e) => `${e[0]}:${e[1]}`).join(' ');
      },
      main: {
        javascript: String.raw`const fs = require('fs');

@@FUNCAO@@

// Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
const linhas = fs.readFileSync(process.argv[2] ?? 0, 'utf8').replace(/^﻿/, '').split(/\r?\n/);
let pos = 0;
const casos = Number(linhas[pos++]);
const saida = [];
for (let c = 0; c < casos; c++) {
  const n = Number(linhas[pos++]);
  const tarefas = [];
  for (let i = 0; i < n; i++) tarefas.push(linhas[pos++].trim().split(/\s+/).map(Number));
  const ordem = agendar(tarefas);
  saida.push(ordem.length === 0 ? '-' : ordem.map((e) => e[0] + ':' + e[1]).join(' '));
}
console.log(saida.join('\n'));
`,
        python: String.raw`import sys

@@FUNCAO@@


def main():
    # Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
    if len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8-sig") as f:
            texto = f.read()
    else:
        sys.stdin.reconfigure(encoding="utf-8-sig")
        texto = sys.stdin.read()
    linhas = iter(texto.split("\n"))
    saida = []
    for _ in range(int(next(linhas))):
        n = int(next(linhas))
        tarefas = [list(map(int, next(linhas).split())) for _ in range(n)]
        ordem = agendar(tarefas)
        saida.append(" ".join(f"{e[0]}:{e[1]}" for e in ordem) if ordem else "-")
    print("\n".join(saida))


main()
`,
        java: String.raw`import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {

    record Tarefa(int id, int chegada, int duracao, int prioridade) {}
    record Execucao(int id, long inicio) {}

    @@FUNCAO@@

    // Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
    public static void main(String[] args) throws IOException {
        InputStream fonte = args.length > 0 ? new FileInputStream(args[0]) : System.in;
        BufferedReader in = new BufferedReader(new InputStreamReader(fonte, StandardCharsets.UTF_8));
        StringBuilder saida = new StringBuilder();
        int casos = Integer.parseInt(in.readLine().replace("﻿", "").trim());
        for (int c = 0; c < casos; c++) {
            int n = Integer.parseInt(in.readLine().trim());
            List<Tarefa> tarefas = new ArrayList<>(n);
            for (int i = 0; i < n; i++) {
                StringTokenizer st = new StringTokenizer(in.readLine());
                tarefas.add(new Tarefa(Integer.parseInt(st.nextToken()), Integer.parseInt(st.nextToken()), Integer.parseInt(st.nextToken()), Integer.parseInt(st.nextToken())));
            }
            List<Execucao> ordem = agendar(tarefas);
            if (ordem.isEmpty()) saida.append('-');
            for (int i = 0; i < ordem.size(); i++) {
                if (i > 0) saida.append(' ');
                saida.append(ordem.get(i).id()).append(':').append(ordem.get(i).inicio());
            }
            saida.append('\n');
        }
        System.out.print(saida);
    }
}
`,
        csharp: String.raw`using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;

public record Tarefa(int Id, int Chegada, int Duracao, int Prioridade);

public static class Program
{
    @@FUNCAO@@

    // Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
    public static void Main(string[] args)
    {
        string texto = args.Length > 0 ? File.ReadAllText(args[0], Encoding.UTF8) : Console.In.ReadToEnd();
        string[] linhas = texto.TrimStart('﻿').Replace("\r", "").Split('\n');
        int pos = 0;
        int casos = int.Parse(linhas[pos++].Trim());
        var saida = new StringBuilder();
        for (int c = 0; c < casos; c++)
        {
            int n = int.Parse(linhas[pos++].Trim());
            var tarefas = new List<Tarefa>(n);
            for (int i = 0; i < n; i++)
            {
                int[] v = linhas[pos++].Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
                tarefas.Add(new Tarefa(v[0], v[1], v[2], v[3]));
            }
            var ordem = Agendar(tarefas);
            saida.Append(ordem.Count == 0 ? "-" : string.Join(" ", ordem.Select(e => e.Id + ":" + e.Inicio))).Append('\n');
        }
        Console.Write(saida);
    }
}
`,
      },
      complexity: (p) => ({
        type: 'mcq',
        prompt: `O caso "grande" tem dezenas de milhares de tarefas (até ${num(p, 'maxN').toLocaleString('pt-BR')}), e a fila de pendentes passa da metade delas quase o tempo todo. No modo local o app não mede o tempo do seu computador: qual custo a solução precisa ter para esse caso terminar rápido?`,
        options: [
          'O(n log n): ordenar por chegada uma vez e guardar as prontas numa heap (fila de prioridade)',
          'O(n²): a cada escolha, percorrer todas as pendentes atrás da mais urgente',
          'O(n² log n): reordenar a lista de pendentes a cada tarefa escolhida',
          'O(n): uma passada só, sem ordenar nada, resolve qualquer ordem de chegada',
        ],
        answer: 0,
        explanation: 'Com a fila de pendentes do tamanho de n/2, varrer tudo a cada escolha dá ~n²/2 comparações (bilhões, no caso grande). A heap tira a mais urgente em O(log n): n escolhas custam O(n log n). Sem ordenar não dá: a ordem depende da chegada e da prioridade.',
      }),
    },
    tags: [
      { id: 'exemplo', hint: 'Exemplo pequeno e misto: prioridades, uma chegada no meio e uma pausa.' },
      { id: 'vazia', hint: 'Nenhuma tarefa.' },
      { id: 'uma', hint: 'Uma única tarefa que chega depois do instante 0.' },
      { id: 'mesma-chegada', hint: 'Várias tarefas chegando juntas, com prioridades repetidas.' },
      { id: 'pausa', hint: 'Worker ocioso entre tarefas: o relógio precisa pular.' },
      { id: 'empate-prioridade', hint: 'Mesma prioridade: o desempate da sua semente.' },
      { id: 'empate-total', hint: 'Tarefas iguais em tudo menos no `id`.' },
      { id: 'chegada-no-limite', hint: 'Tarefa que chega exatamente quando a anterior termina.' },
      { id: 'tempo-grande', hint: 'Chegadas perto de 10⁹: nada de avançar o relógio de 1 em 1.' },
      { id: 'aleatorio', hint: 'Entradas embaralhadas, com prioridades negativas e muitos empates.' },
      { id: 'grande', hint: 'Dezenas de milhares de tarefas com a fila de pendentes enorme: o custo importa.' },
    ],
    tests: (p, rng) => {
      const cases: MissionTestCase[] = [];
      const add = (tag: string, ts: Tarefa[]) => cases.push({ tag, args: [ts] });
      add('exemplo', exemploDe(rng));
      add('vazia', []);
      add('uma', [[rng.int(1, 50), rng.int(3, 40), rng.int(1, 9), rng.int(-3, 3)]]);
      {
        const c = rng.int(0, 20);
        add('mesma-chegada', tarefasAleatorias(rng, { n: 9, chegadaMax: 0, durMin: 1, durMax: 6, prioMin: 1, prioMax: 3, base: c }));
      }
      {
        // Blocos separados por pausas longas.
        const ids = rng.shuffle(Array.from({ length: 9 }, (_, i) => i + 1));
        const ts: Tarefa[] = [];
        let base = rng.int(0, 5);
        for (let b = 0; b < 3; b++) {
          for (let k = 0; k < 3; k++) ts.push([ids[b * 3 + k], base + k, rng.int(1, 4), rng.int(1, 4)]);
          base += rng.int(60, 200);
        }
        add('pausa', rng.shuffle(ts));
      }
      {
        // A tarefa mais curta chega por último; todas com a mesma prioridade.
        const n = 6;
        const ids = rng.shuffle(Array.from({ length: n }, (_, i) => i + 1));
        const ts: Tarefa[] = Array.from({ length: n }, (_, k) => [ids[k], k, 10 - k, 3] as Tarefa);
        add('empate-prioridade', rng.shuffle(ts));
      }
      {
        const ids = rng.shuffle([1, 2, 3, 4, 5, 6, 7]);
        add('empate-total', ids.map((id) => [id, 2, 3, 2] as Tarefa));
      }
      {
        // A(0, dur 5) roda até t = 5; B espera desde t = 1; C chega em t = 5 e é a mais urgente.
        const ids = rng.shuffle([1, 2, 3, 4]);
        const bom = num(p, 'prioSinal') === 1 ? 1 : 9;
        const ruim = num(p, 'prioSinal') === 1 ? 9 : 1;
        const meio = 5;
        add('chegada-no-limite', rng.shuffle([
          [ids[0], 0, 5, meio],
          [ids[1], 1, 3, ruim],
          [ids[2], 5, 2, bom],
          [ids[3], 5, 4, ruim],
        ] as Tarefa[]));
      }
      add('tempo-grande', tarefasAleatorias(rng, { n: 40, chegadaMax: 100_000_000, durMin: 1, durMax: 3_000_000, prioMin: 1, prioMax: 4, base: 900_000_000 }));
      for (let k = 0; k < 4; k++) {
        add('aleatorio', tarefasAleatorias(rng, { n: rng.int(150, 400), chegadaMax: rng.int(60, 400), durMin: 1, durMax: rng.int(2, 6), prioMin: -6, prioMax: 6 }));
      }
      {
        // Quase tudo chega no primeiro quarto do tempo, e o worker atende 1 a cada ~4 unidades: a fila de
        // pendentes passa de n/2 durante quase toda a execução. Uma varredura O(n²), mesmo correta e enxuta,
        // faz ~n²/2 comparações e estoura o limite; a heap (O(n log n)) termina em poucos décimos de segundo.
        const n = rng.int(70000, 78000);
        add('grande', tarefasAleatorias(rng, { n, chegadaMax: Math.floor(n / 4), durMin: 2, durMax: 6, prioMin: 1, prioMax: 1000 }));
      }
      return cases;
    },
    validArgs: (p, args) => {
      if (args.length !== 1) return 'precisa de 1 argumento';
      const ts = args[0];
      if (!Array.isArray(ts)) return 'tarefas precisa ser lista';
      if (ts.length > num(p, 'maxN')) return 'mais tarefas que o limite';
      const ids = new Set<number>();
      for (const t of ts as unknown[]) {
        if (!Array.isArray(t) || t.length !== 4 || t.some((x) => !Number.isInteger(x))) return 'cada tarefa é [id, chegada, duracao, prioridade] inteiros';
        const [id, chegada, dur] = t as number[];
        if (id < 1 || ids.has(id)) return 'id inválido ou repetido';
        ids.add(id);
        if (chegada < 0 || chegada > 1_000_000_000) return 'chegada fora de 0..10⁹';
        if (dur < 1) return 'duracao < 1';
      }
      return null;
    },
    solve: (p, args) => agendar(p, args[0] as Tarefa[]),
    reference: {
      javascript: [
      'function agendar(tarefas) {',
      '  const S = {prioSinal}; // 1 se o menor número é o mais urgente; -1 se o maior',
      '  const chave = (t) => {chaveJs};',
      '  const antes = (a, b) => {',
      '    const x = chave(a), y = chave(b);',
      '    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i];',
      '    return false;',
      '  };',
      '  // Heap binária das tarefas prontas.',
      '  const heap = [];',
      '  const subir = (i) => {',
      '    while (i > 0) {',
      '      const pai = (i - 1) >> 1;',
      '      if (!antes(heap[i], heap[pai])) break;',
      '      [heap[i], heap[pai]] = [heap[pai], heap[i]];',
      '      i = pai;',
      '    }',
      '  };',
      '  const descer = (i) => {',
      '    for (;;) {',
      '      const l = 2 * i + 1, r = l + 1;',
      '      let m = i;',
      '      if (l < heap.length && antes(heap[l], heap[m])) m = l;',
      '      if (r < heap.length && antes(heap[r], heap[m])) m = r;',
      '      if (m === i) return;',
      '      [heap[i], heap[m]] = [heap[m], heap[i]];',
      '      i = m;',
      '    }',
      '  };',
      '  const empurrar = (t) => { heap.push(t); subir(heap.length - 1); };',
      '  const tirar = () => {',
      '    const topo = heap[0];',
      '    const ultimo = heap.pop();',
      '    if (heap.length > 0) { heap[0] = ultimo; descer(0); }',
      '    return topo;',
      '  };',
      '  // Ordena UMA vez por chegada (numa cópia, sem mexer na entrada).',
      '  const porChegada = tarefas.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]);',
      '  const saida = [];',
      '  let i = 0;',
      '  let t = 0;',
      '  while (i < porChegada.length || heap.length > 0) {',
      '    if (heap.length === 0 && t < porChegada[i][1]) t = porChegada[i][1];',
      '    while (i < porChegada.length && porChegada[i][1] <= t) empurrar(porChegada[i++]);',
      '    const x = tirar();',
      '    saida.push([x[0], t]);',
      '    t += x[2];',
      '  }',
      '  return saida;',
      '}',
    ].join('\n'),
      python: [
        'import heapq',
        '',
        '',
        'def agendar(tarefas):',
        '    S = {prioSinal}  # 1 se o menor número é o mais urgente; -1 se o maior',
        '    por_chegada = sorted(tarefas, key=lambda t: (t[1], t[0]))  # ordena UMA vez, numa cópia',
        '    prontas = []  # heap de (chave de urgência, tarefa)',
        '    saida = []',
        '    i, t = 0, 0',
        '    while i < len(por_chegada) or prontas:',
        '        if not prontas and t < por_chegada[i][1]:',
        '            t = por_chegada[i][1]',
        '        while i < len(por_chegada) and por_chegada[i][1] <= t:',
        '            x = por_chegada[i]',
        '            heapq.heappush(prontas, ((S * x[3], {desempPy}, x[1], x[0]), x))',
        '            i += 1',
        '        _, x = heapq.heappop(prontas)',
        '        saida.append([x[0], t])',
        '        t += x[2]',
        '    return saida',
      ].join('\n'),
      java: [
        'static List<Execucao> agendar(List<Tarefa> tarefas) {',
        '    final int S = {prioSinal}; // 1 se o menor número é o mais urgente; -1 se o maior',
        '    // Heap (fila de prioridade) das tarefas prontas, na ordem de urgência da semente.',
        '    PriorityQueue<Tarefa> prontas = new PriorityQueue<>({ordemJava});',
        '    List<Tarefa> porChegada = new ArrayList<>(tarefas);',
        '    porChegada.sort(Comparator.comparingInt(Tarefa::chegada).thenComparingInt(Tarefa::id));',
        '    List<Execucao> saida = new ArrayList<>();',
        '    int i = 0;',
        '    long t = 0;',
        '    while (i < porChegada.size() || !prontas.isEmpty()) {',
        '        if (prontas.isEmpty() && t < porChegada.get(i).chegada()) t = porChegada.get(i).chegada();',
        '        while (i < porChegada.size() && porChegada.get(i).chegada() <= t) prontas.add(porChegada.get(i++));',
        '        Tarefa x = prontas.poll();',
        '        saida.add(new Execucao(x.id(), t));',
        '        t += x.duracao();',
        '    }',
        '    return saida;',
        '}',
      ].join('\n'),
      csharp: [
        'static List<(int Id, long Inicio)> Agendar(List<Tarefa> tarefas)',
        '{',
        '    const int S = {prioSinal}; // 1 se o menor número é o mais urgente; -1 se o maior',
        '    // Heap (fila de prioridade) das prontas; a prioridade é a chave de urgência da semente.',
        '    var prontas = new PriorityQueue<Tarefa, (int, int, int, int)>();',
        '    var porChegada = tarefas.OrderBy(x => x.Chegada).ThenBy(x => x.Id).ToList();',
        '    var saida = new List<(int Id, long Inicio)>();',
        '    int i = 0;',
        '    long t = 0;',
        '    while (i < porChegada.Count || prontas.Count > 0)',
        '    {',
        '        if (prontas.Count == 0 && t < porChegada[i].Chegada) t = porChegada[i].Chegada;',
        '        while (i < porChegada.Count && porChegada[i].Chegada <= t)',
        '        {',
        '            var x = porChegada[i++];',
        '            prontas.Enqueue(x, (S * x.Prioridade, {desempCs}, x.Chegada, x.Id));',
        '        }',
        '        var tarefa = prontas.Dequeue();',
        '        saida.Add((tarefa.Id, t));',
        '        t += tarefa.Duracao;',
        '    }',
        '    return saida;',
        '}',
      ].join('\n'),
    },
    // Varredura O(n²) CORRETA e enxuta (sem alocar nada por comparação): acerta tudo, mas estoura o tempo
    // no caso grande. O validador confere as duas coisas em algumas sementes.
    slowReference: [
      'function agendar(tarefas) {',
      '  const S = {prioSinal};',
      "  const curta = '{desempate}' === 'curta';",
      '  const antes = (a, b) => {',
      '    const pa = S * a[3], pb = S * b[3];',
      '    if (pa !== pb) return pa < pb;',
      '    if (curta && a[2] !== b[2]) return a[2] < b[2];',
      '    if (a[1] !== b[1]) return a[1] < b[1];',
      '    return a[0] < b[0];',
      '  };',
      '  const ts = tarefas.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]);',
      '  const pend = [];',
      '  const saida = [];',
      '  let i = 0, t = 0;',
      '  while (i < ts.length || pend.length > 0) {',
      '    if (pend.length === 0 && t < ts[i][1]) t = ts[i][1];',
      '    while (i < ts.length && ts[i][1] <= t) pend.push(ts[i++]);',
      '    let m = 0;',
      '    for (let k = 1; k < pend.length; k++) if (antes(pend[k], pend[m])) m = k;',
      '    const x = pend[m];',
      '    pend[m] = pend[pend.length - 1];',
      '    pend.pop();',
      '    saida.push([x[0], t]);',
      '    t += x[2];',
      '  }',
      '  return saida;',
      '}',
    ].join('\n'),
    timeoutMs: 3000,
  },

  aiAnswer: {
    intro: 'Claro! Aqui está o escalonador. Ele ordena por chegada e simula o relógio, com custo O(n log n):',
    lang: 'js',
    lines: {
      javascript: [
        'function agendar(tarefas) {',
        '  // Ordena por chegada e escolhe a mais urgente a cada passo: O(n log n).',
        '  tarefas.sort((a, b) => a[1] - b[1]);',
        '  let t = tarefas[0][1];',
        '  const pendentes = [];',
        '  const saida = [];',
        '  let i = 0;',
        '  while (i < tarefas.length || pendentes.length > 0) {',
        '    while (i < tarefas.length && tarefas[i][1] < t) pendentes.push(tarefas[i++]);',
        '    if (pendentes.length === 0) { t = tarefas[i][1]; while (i < tarefas.length && tarefas[i][1] === t) pendentes.push(tarefas[i++]); }',
        '    let melhor = 0;',
        '    for (let k = 1; k < pendentes.length; k++) {',
        '      if (pendentes[k][3] {prioCmp} pendentes[melhor][3]) melhor = k;',
        '    }',
        '    const [id, , dur] = pendentes.splice(melhor, 1)[0];',
        '    saida.push([id, t]);',
        '    t += dur;',
        '  }',
        '  return saida;',
        '}',
      ],
      python: [
        'def agendar(tarefas):',
        '    # Ordena por chegada e escolhe a mais urgente a cada passo: O(n log n).',
        '    tarefas.sort(key=lambda x: x[1])',
        '    t = tarefas[0][1]',
        '    pendentes = []',
        '    saida = []',
        '    i = 0',
        '    while i < len(tarefas) or pendentes:',
        '        while i < len(tarefas) and tarefas[i][1] < t:',
        '            pendentes.append(tarefas[i])',
        '            i += 1',
        '        if not pendentes:',
        '            t = tarefas[i][1]',
        '            while i < len(tarefas) and tarefas[i][1] == t:',
        '                pendentes.append(tarefas[i])',
        '                i += 1',
        '        melhor = 0',
        '        for k in range(1, len(pendentes)):',
        '            if pendentes[k][3] {prioCmp} pendentes[melhor][3]:',
        '                melhor = k',
        '        id_tarefa, _, dur, _ = pendentes.pop(melhor)',
        '        saida.append([id_tarefa, t])',
        '        t += dur',
        '    return saida',
      ],
      java: [
        'static List<Execucao> agendar(List<Tarefa> tarefas) {',
        '    // Ordena por chegada e escolhe a mais urgente a cada passo: O(n log n).',
        '    tarefas.sort(Comparator.comparingInt(Tarefa::chegada));',
        '    long t = tarefas.get(0).chegada();',
        '    List<Tarefa> pendentes = new ArrayList<>();',
        '    List<Execucao> saida = new ArrayList<>();',
        '    int i = 0;',
        '    while (i < tarefas.size() || !pendentes.isEmpty()) {',
        '        while (i < tarefas.size() && tarefas.get(i).chegada() < t) pendentes.add(tarefas.get(i++));',
        '        if (pendentes.isEmpty()) {',
        '            t = tarefas.get(i).chegada();',
        '            while (i < tarefas.size() && tarefas.get(i).chegada() == t) pendentes.add(tarefas.get(i++));',
        '        }',
        '        int melhor = 0;',
        '        for (int k = 1; k < pendentes.size(); k++) {',
        '            if (pendentes.get(k).prioridade() {prioCmp} pendentes.get(melhor).prioridade()) melhor = k;',
        '        }',
        '        Tarefa x = pendentes.remove(melhor);',
        '        saida.add(new Execucao(x.id(), t));',
        '        t += x.duracao();',
        '    }',
        '    return saida;',
        '}',
      ],
      csharp: [
        'static List<(int Id, long Inicio)> Agendar(List<Tarefa> tarefas) {',
        '    // Ordena por chegada e escolhe a mais urgente a cada passo: O(n log n).',
        '    tarefas.Sort((a, b) => a.Chegada.CompareTo(b.Chegada));',
        '    long t = tarefas[0].Chegada;',
        '    var pendentes = new List<Tarefa>();',
        '    var saida = new List<(int Id, long Inicio)>();',
        '    int i = 0;',
        '    while (i < tarefas.Count || pendentes.Count > 0) {',
        '        while (i < tarefas.Count && tarefas[i].Chegada < t) pendentes.Add(tarefas[i++]);',
        '        if (pendentes.Count == 0) {',
        '            t = tarefas[i].Chegada;',
        '            while (i < tarefas.Count && tarefas[i].Chegada == t) pendentes.Add(tarefas[i++]);',
        '        }',
        '        int melhor = 0;',
        '        for (int k = 1; k < pendentes.Count; k++) {',
        '            if (pendentes[k].Prioridade {prioCmp} pendentes[melhor].Prioridade) melhor = k;',
        '        }',
        '        var x = pendentes[melhor];',
        '        pendentes.RemoveAt(melhor);',
        '        saida.Add((x.Id, t));',
        '        t += x.Duracao;',
        '    }',
        '    return saida;',
        '}',
      ],
    },
    errors: [
      {
        line: 2,
        kind: 'complexidade',
        why: 'O comentário promete O(n log n), mas o `for` das {{js=linhas 12 a 14 | py=linhas 18 a 20 | java=linhas 15 a 17 | cs=linhas 15 a 17}} varre **toda** a fila de pendentes a cada tarefa executada, e {{js=o `splice` | py=o `pop(melhor)` | java=o `remove(melhor)` | cs=o `RemoveAt(melhor)`}} também é O(n). No pior caso (fila grande) o custo é O(n²): com dezenas de milhares de tarefas, estoura o tempo.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 2: qual é o custo real do laço principal dessa função no pior caso?',
          options: [
            'O(n²): a cada tarefa, a fila de pendentes é varrida inteira (e {{js=o `splice` | py=o `pop(melhor)` | java=o `remove(melhor)` | cs=o `RemoveAt(melhor)`}} desloca itens)',
            'O(n log n): o `sort` domina e o resto é linear',
            'O(n): cada tarefa entra e sai da fila uma vez',
            'O(log n): a fila é dividida ao meio a cada escolha',
          ],
          answer: 0,
          explanation: 'Uma varredura O(n) dentro de um laço que roda n vezes dá O(n²). Para ter O(n log n) a fila de pendentes precisa ser uma heap, que entrega a mais urgente em O(log n).',
        }),
      },
      {
        line: 3,
        kind: 'logica',
        why: '{{js=`sort` | py=`sort` | java=`sort` | cs=`Sort`}} ordena a lista **no lugar**: a função altera o argumento do chamador, e a regra proíbe isso. Quem chamou passa a ter a lista reordenada sem saber. O certo é ordenar uma cópia.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 3: como ordenar por chegada sem alterar a lista recebida?',
          options: [
            'Ordenar uma cópia: {{js=`tarefas.slice().sort(...)` | py=`sorted(tarefas, key=...)` | java=criar `new ArrayList<>(tarefas)` e chamar `sort` nela | cs=`tarefas.OrderBy(...).ToList()`}}',
            '{{js=Chamar `Object.freeze(tarefas)` antes do `sort` | py=Converter para `tuple(tarefas)` antes do `sort` | java=Trocar por `List.copyOf(tarefas)` antes do `sort` | cs=Chamar `tarefas.AsReadOnly()` antes do `Sort`}}',
            'Ordenar e depois "desordenar" de volta no fim da função',
            'Deixar como está e avisar no comentário que a lista muda',
          ],
          answer: 0,
          explanation: '{{js=`slice()` (ou `[...tarefas]`) cria a cópia em O(n). `Object.freeze` faria o `sort` lançar erro; | py=`sorted()` (ou `tarefas[:]`) cria a cópia em O(n). Uma `tuple` nem tem `sort`, então daria erro; | java=`new ArrayList<>(tarefas)` cria a cópia em O(n). `List.copyOf` devolve uma lista imutável e o `sort` lançaria `UnsupportedOperationException`; | cs=`OrderBy(...).ToList()` cria a cópia em O(n). `AsReadOnly()` nem expõe o `Sort`, então nem compila;}} reordenar de volta é frágil; só avisar não cumpre a regra.',
        }),
      },
      {
        line: 4,
        kind: 'borda',
        why: 'Com a lista vazia, {{js=`tarefas[0]` é `undefined` e `tarefas[0][1]` lança TypeError | py=`tarefas[0]` lança `IndexError` | java=`tarefas.get(0)` lança `IndexOutOfBoundsException` | cs=`tarefas[0]` lança `ArgumentOutOfRangeException`}}. A regra manda devolver {{js=`[]` | py=`[]` | java=uma lista vazia | cs=uma lista vazia}}.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 4: o que falta para a lista vazia?',
          options: [
            'Um guarda no início: {{js=`if (tarefas.length === 0) return [];` | py=`if not tarefas: return []` | java=`if (tarefas.isEmpty()) return new ArrayList<>();` | cs=`if (tarefas.Count == 0) return new();`}}',
            'Trocar por {{js=`tarefas[0]?.[1] ?? 0` | py=`tarefas[0][1] if tarefas else 0` | java=`tarefas.isEmpty() ? 0 : tarefas.get(0).chegada()` | cs=`tarefas.Count > 0 ? tarefas[0].Chegada : 0`}} e seguir adiante',
            'Envolver tudo em {{js=`try/catch` e devolver `null` | py=`try/except` e devolver `None` | java=`try/catch` e devolver `null` | cs=`try/catch` e devolver `null`}}',
            'Nada: lista vazia não é uma entrada válida',
          ],
          answer: 0,
          explanation: 'Entrada vazia é válida e tem saída definida ({{js=`[]` | py=`[]` | java=uma lista vazia | cs=uma lista vazia}}). Um guarda explícito deixa isso claro; {{js=`try/catch` devolvendo `null` | py=`try/except` devolvendo `None` | java=`try/catch` devolvendo `null` | cs=`try/catch` devolvendo `null`}} quebra o contrato de tipo.',
        }),
      },
      {
        line: 9,
        kind: 'borda',
        why: 'A tarefa que chega **exatamente** em `t` já está pronta (`chegada <= t`). Com `<`, ela fica de fora da escolha deste passo, e uma menos urgente que já esperava roda na frente.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 9: qual condição define "já chegou" na regra do enunciado?',
          options: ['{{js=`tarefas[i][1] <= t` | py=`tarefas[i][1] <= t` | java=`tarefas.get(i).chegada() <= t` | cs=`tarefas[i].Chegada <= t`}}', '{{js=`tarefas[i][1] < t` | py=`tarefas[i][1] < t` | java=`tarefas.get(i).chegada() < t` | cs=`tarefas[i].Chegada < t`}}', '{{js=`tarefas[i][1] === t` | py=`tarefas[i][1] == t` | java=`tarefas.get(i).chegada() == t` | cs=`tarefas[i].Chegada == t`}}', '{{js=`tarefas[i][1] > t` | py=`tarefas[i][1] > t` | java=`tarefas.get(i).chegada() > t` | cs=`tarefas[i].Chegada > t`}}'],
          answer: 0,
          explanation: 'Chegou em `t` ou antes: `chegada <= t`. Erro de "um a menos" no limite é clássico e só aparece num teste com chegada exatamente no fim da tarefa anterior.',
        }),
      },
      {
        line: { javascript: 13, python: 19, java: 16, csharp: 16 },
        kind: 'logica',
        why: 'Só compara a prioridade, com `{prioCmp}` estrito: num empate sobra a tarefa que estiver primeiro em `pendentes`. A regra pede o desempate da sua semente ({desempTexto}) e, por fim, o menor `id`.',
        fix: (p) => {
          const certo = p.desempate === 'curta' ? '`[prioridade, duracao, chegada, id]`' : '`[prioridade, chegada, id]`';
          const alt = p.desempate === 'curta' ? '`[prioridade, chegada, id]`' : '`[prioridade, duracao, id]`';
          return {
            type: 'mcq',
            prompt: 'Linha {{js=13 | py=19 | java=16 | cs=16}}: em que ordem a comparação precisa olhar os campos? (Considere a prioridade já ajustada pelo sentido da sua semente.)',
            options: [certo, alt, '`[prioridade]`, e o resto fica na ordem em que entrou', '`[id, prioridade]`'],
            answer: 0,
            explanation: `Para a sua semente o desempate é ${p.desempTexto}; depois, o menor id. Comparar campo a campo, na ordem, é o jeito mais simples de não esquecer nenhum.`,
          };
        },
      },
    ],
  },

  twists: [
    {
      id: 'k-trabalhadores',
      title: 'Vários workers',
      text: 'O servidor agora tem **{kTrab} workers** iguais. Sempre que um worker fica livre, ele pega a tarefa mais urgente pelas mesmas regras. A função passa a devolver `[id, inicio, worker]`.',
      questions: (p) => {
        const n = num(p, 'tkN');
        const d = num(p, 'tkD');
        const k = num(p, 'kTrab');
        return [
          {
            type: 'numeric',
            prompt: `${n} tarefas iguais (duração ${d}), todas com chegada 0, e ${k} workers. Em que instante termina a última?`,
            answer: Math.ceil(n / k) * d,
            unit: 'unidades',
            explanation: `Cada worker faz ceil(${n} ÷ ${k}) = ${Math.ceil(n / k)} tarefas de ${d}: a última termina em ${Math.ceil(n / k) * d}.`,
          },
          {
            type: 'mcq',
            prompt: 'Que estrutura **adicional** mantém o código em O(n log n)?',
            options: [
              'Uma segunda heap com o instante em que cada worker fica livre (o menor sai primeiro)',
              'Um array de workers varrido a cada tarefa para achar o livre',
              'Uma heap por prioridade, com uma tarefa em cada',
              'Nenhuma: basta rodar o algoritmo antigo k vezes',
            ],
            answer: 0,
            explanation: 'A heap de workers entrega o próximo livre em O(log k). Varrer o array custa O(k) por tarefa; rodar k vezes não divide o trabalho entre workers.',
          },
          {
            type: 'aberta',
            prompt: 'Em 2 a 4 frases: o que muda no laço principal e que teste novo você escreveria?',
            minChars: 80,
            rubric: [
              { criterion: 'Diz que o relógio passa a ser o instante em que o próximo worker fica livre' },
              { criterion: 'Cita a heap de workers' },
              { criterion: 'Propõe um teste concreto', hint: 'Ex.: k workers e menos de k tarefas.' },
            ],
            modelAnswer: [
              'O relógio passa a ser o menor instante livre entre os workers (uma segunda heap). A cada passo tiro o worker que libera primeiro, avanço o relógio até esse instante, pego a tarefa mais urgente e devolvo o worker com o novo instante livre. Teste novo: menos tarefas do que workers, e várias chegando juntas.',
            ],
            explanation: 'Duas heaps, cada uma com um critério. A ideia da primeira versão continua: só que agora há dois "mínimos" para acompanhar.',
          },
        ];
      },
    },
    {
      id: 'stream',
      title: 'Stream que não cabe em memória',
      text: 'As tarefas deixam de vir numa lista: chegam por um **stream contínuo**, já em ordem de chegada, e o histórico completo **não cabe em memória**. O código só pode guardar o que ainda não rodou.',
      questions: (p) => {
        const l = num(p, 'stL');
        const m = num(p, 'stM');
        const h = num(p, 'stH');
        return [
          {
            type: 'mcq',
            prompt: 'Qual parte da sua função deixa de funcionar com um stream?',
            options: [
              'Ordenar a lista inteira por chegada no começo',
              'Guardar as tarefas prontas numa heap',
              'Comparar prioridades com desempate',
              'Avançar o relógio quando não há tarefa pronta',
            ],
            answer: 0,
            explanation: 'O `sort` inicial precisa de **todas** as tarefas. Com o stream já em ordem de chegada, basta ler a próxima e empurrar na heap; o resto continua igual.',
          },
          {
            type: 'numeric',
            prompt: `Chegam ${l.toLocaleString('pt-BR')} tarefas por segundo e o worker atende ${m.toLocaleString('pt-BR')} por segundo. Quantas tarefas pendentes existem depois de ${h} horas de carga assim?`,
            answer: (l - m) * 3600 * h,
            unit: 'tarefas',
            explanation: `(${l} − ${m}) × 3600 × ${h} = ${((l - m) * 3600 * h).toLocaleString('pt-BR')}. Se chega mais do que sai, a heap cresce sem parar.`,
          },
          {
            type: 'aberta',
            prompt: 'A fila de pendentes cresce sem parar. Que decisões de projeto (não de código) você levaria ao time? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Reconhece que o problema é de capacidade: chega mais do que sai' },
              { criterion: 'Propõe uma medida concreta', hint: 'Ex.: mais workers, limite de fila com recusa, descartar o que expirou.' },
              { criterion: 'Cita o que monitorar', hint: 'Ex.: tamanho da fila, idade da tarefa mais antiga.' },
            ],
            modelAnswer: [
              'Nenhuma estrutura resolve chegar mais do que sai: é capacidade. Eu limitaria o tamanho da fila (recusando ou adiando o excesso), escalaria o número de workers e monitoraria o tamanho da fila e a idade da tarefa mais antiga para alertar antes de estourar a memória.',
            ],
            explanation: 'Algoritmo bom não compensa capacidade insuficiente: a fila infinita só adia a falha.',
          },
        ];
      },
    },
    {
      id: 'envelhecimento',
      title: 'Fim da inanição',
      text: 'Tarefas pouco urgentes **nunca rodam** quando sempre chega algo mais urgente. A regra nova (idealize contínua): a cada **{agingA}** unidades de espera, a tarefa ganha 1 ponto de urgência.',
      questions: (p) => {
        const a = num(p, 'agingA');
        const menor = p.prio === 'menor';
        const pr = num(p, 'agP');
        const c = num(p, 'agC');
        const chave = menor ? pr * a + c : pr * a - c;
        return [
          {
            type: 'mcq',
            prompt: 'Por que a heap da primeira versão deixa de bastar do jeito que está?',
            options: [
              'A urgência de cada tarefa muda com o tempo, e a heap supõe chaves que não mudam depois de inseridas',
              'Heaps não aceitam prioridades repetidas',
              'O `sort` por chegada deixa de ser possível',
              `A heap só funciona com no máximo ${a} tarefas`,
            ],
            answer: 0,
            explanation: 'A ordem interna da heap é montada na inserção. Se as chaves mudam por fora, a invariante quebra e o topo pode não ser mais a mais urgente.',
          },
          {
            type: 'mcq',
            prompt: menor
              ? `Urgência efetiva = prioridade − (t − chegada) ÷ ${a} (menor = mais urgente). Todas as pendentes envelhecem no mesmo ritmo. Que chave **fixa** (sem depender de t) mantém a mesma ordem entre elas?`
              : `Urgência efetiva = prioridade + (t − chegada) ÷ ${a} (maior = mais urgente). Todas as pendentes envelhecem no mesmo ritmo. Que chave **fixa** (sem depender de t) mantém a mesma ordem entre elas?`,
            options: menor
              ? [`prioridade × ${a} + chegada (menor primeiro)`, `prioridade × ${a} − chegada (menor primeiro)`, 'chegada apenas', `prioridade ÷ ${a} (menor primeiro)`]
              : [`prioridade × ${a} − chegada (maior primeiro)`, `prioridade × ${a} + chegada (maior primeiro)`, 'chegada apenas', `prioridade ÷ ${a} (maior primeiro)`],
            answer: 0,
            explanation: menor
              ? `Multiplicando por ${a}: prioridade × ${a} − t + chegada. O termo −t é igual para todas as pendentes e não muda quem ganha; sobra prioridade × ${a} + chegada, que não depende de t. A heap volta a funcionar.`
              : `Multiplicando por ${a}: prioridade × ${a} + t − chegada. O termo +t é igual para todas as pendentes; sobra prioridade × ${a} − chegada, fixa. A heap volta a funcionar.`,
          },
          {
            type: 'numeric',
            prompt: `Para uma tarefa de prioridade ${pr} que chegou em ${c}, qual é a chave fixa da questão anterior (com ${a})?`,
            answer: chave,
            explanation: `${pr} × ${a} ${menor ? '+' : '−'} ${c} = ${chave}.`,
          },
          {
            type: 'aberta',
            prompt: `A regra real usa degraus (a cada ${a} unidades, não contínua). A chave fixa ainda dá o mesmo resultado? Explique em 2 a 4 frases.`,
            minChars: 80,
            rubric: [
              { criterion: 'Diz que com degraus a ordem pode divergir da chave contínua' },
              { criterion: 'Propõe um jeito de tratar: recalcular, bucket por faixa ou testar contra a versão lenta' },
              { criterion: 'Cita um teste que compara as duas versões' },
            ],
            modelAnswer: [
              'Não necessariamente: com degraus (floor) duas tarefas empatam dentro do mesmo degrau e a chave contínua as separa. Eu escreveria a versão lenta (varredura) como oráculo e compararia com a heap em muitas entradas aleatórias; se divergirem, trato o degrau explicitamente.',
            ],
            explanation: 'Quando a regra simplifica só por idealização, a versão lenta e simples serve de oráculo para provar que a rápida está certa.',
          },
        ];
      },
    },
  ],

  teachBack: {
    type: 'aberta',
    prompt: 'Explique, para um colega que vai manter o seu `agendar`, como ele funciona e por que aguenta dezenas de milhares de tarefas. Use suas palavras (não cole o código).',
    minChars: 250,
    rubric: [
      { criterion: 'Diz por que usa uma heap e o custo de cada operação (O(log n))' },
      { criterion: 'Descreve o laço: pula o relógio, empurra as chegadas, tira a mais urgente' },
      { criterion: 'Explica o desempate e por que o `id` é o último critério' },
      { criterion: 'Cita dois casos de borda e como são tratados', hint: 'Ex.: lista vazia, chegada exatamente em t, pausa.' },
      { criterion: 'Aponta um erro da IA que você achou e como percebeu' },
    ],
    modelAnswer: [
      'Ordeno uma cópia por chegada uma vez e simulo o relógio. As tarefas prontas ficam numa heap cujo comparador segue a regra de urgência e o desempate, com o id por último para o resultado ser sempre o mesmo. Cada tarefa entra e sai da heap uma vez (O(log n)), então o total é O(n log n); a versão que varre a fila é O(n²) e estourou o teste grande.',
      'Se não há ninguém pronto, o relógio pula para a próxima chegada em vez de andar de 1 em 1. Cuidei da lista vazia e da chegada exatamente em t (`<=`). A IA tinha usado `<` e varria a fila a cada escolha, além de ordenar a lista recebida; percebi pelo teste grande e comparando com o exemplo à mão.',
    ],
    explanation: 'Explicar custo e invariantes com palavras próprias mostra que o código é seu, mesmo que a IA tenha escrito parte dele.',
  },
};
