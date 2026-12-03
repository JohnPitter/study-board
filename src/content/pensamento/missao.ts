import type { AiMission, MissionParams, MissionTestCase } from '../types';
import { m } from './langkit';

/*
 * MISSÃO COM IA — Pensamento de Programação: "Racha da conta".
 * Missão de CÓDIGO: o aluno entrega `racharConta` em JS e o app roda contra testes
 * ocultos gerados pela semente. Modelo de referência para as outras missões de código.
 */

const NOMES = ['Ana', 'Bia', 'Caio', 'Duda', 'Enzo', 'Gabi', 'Hugo', 'Iara', 'João', 'Lia', 'Malu', 'Nina', 'Otto', 'Pedro', 'Rafa', 'Sofia', 'Téo', 'Vini'];

const num = (p: MissionParams, k: string) => p[k] as number;

/** `totalCentavos` na linguagem escolhida (nos textos da correção da IA). */
const TC = m('totalCentavos', 'total_centavos', 'totalCentavos', 'totalCentavos');

/** Taxa de serviço em centavos (aritmética inteira, independente da referência em JS). */
function taxaDe(p: MissionParams, total: number): number {
  if (total < num(p, 'minTaxa')) return 0;
  const bruto = total * num(p, 'taxa'); // centésimos de centavo
  return p.arredModo === 'cima' ? Math.floor((bruto + 99) / 100) : Math.floor((bruto + 50) / 100);
}

/** Oráculo: quanto cada pessoa paga. */
function rachar(p: MissionParams, pessoas: string[], total: number, aniversariante: string | null): Record<string, number> {
  const out: Record<string, number> = {};
  if (pessoas.length === 0) return out;
  const final = total + taxaDe(p, total);
  let pagantes = pessoas.filter((n) => n !== aniversariante);
  if (pagantes.length === 0) pagantes = [...pessoas];
  const base = Math.floor(final / pagantes.length);
  const sobra = final - base * pagantes.length;
  for (const n of pessoas) out[n] = 0;
  const ordem = p.sobraModo === 'ultimos' ? [...pagantes].reverse() : pagantes;
  ordem.forEach((n, i) => { out[n] = base + (i < sobra ? 1 : 0); });
  return out;
}

const reais = (c: number) => `R$ ${(c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const mission: AiMission = {
  id: 'pensamento-missao',
  title: 'Missão com IA: racha da conta',
  summary: 'Especifique, peça à IA, confira e explique uma função que divide a conta do bar em centavos — com taxa, aniversariante e centavos que sobram.',
  minutes: 40,
  passPercent: 70,

  params: {
    generate: (rng) => {
      const taxa = rng.pick([10, 13, 15]);
      const minTaxa = rng.pick([3000, 4000, 5000, 6000, 8000, 10000]);
      const arredModo = rng.pick(['proximo', 'cima']);
      const sobraModo = rng.pick(['primeiros', 'ultimos']);
      const p: MissionParams = {
        taxa,
        minTaxa,
        minTaxaReais: reais(minTaxa),
        minTaxaReaisInt: minTaxa / 100,
        arredModo,
        arredTexto: arredModo === 'proximo' ? 'para o centavo mais próximo (meio centavo arredonda para cima)' : 'sempre para cima (qualquer fração de centavo vira 1 centavo)',
        arredChave: arredModo === 'proximo' ? 'mais proximo' : 'para cima',
        arredFn: arredModo === 'proximo' ? 'round' : 'ceil',
        sobraModo,
        sobraTexto: sobraModo === 'primeiros' ? 'os primeiros' : 'os últimos',
        sobraOrdem: sobraModo === 'primeiros' ? 'pagantes' : 'pagantes.slice().reverse()',
        // Referências em Python/Java/C#: arredondamento em aritmética inteira e quem leva a sobra.
        arredSoma: arredModo === 'proximo' ? 50 : 99,
        sobraCondPy: sobraModo === 'primeiros' ? 'i < sobra' : 'i >= len(pagantes) - sobra',
        sobraCondJava: sobraModo === 'primeiros' ? 'i < sobra' : 'i >= pagantes.size() - sobra',
        sobraCondCs: sobraModo === 'primeiros' ? 'i < sobra' : 'i >= pagantes.Count - sobra',
        couvert: rng.pick([800, 1000, 1200, 1500]),
      };
      // Exemplo do planejamento: consumo acima do mínimo, com taxa fracionada.
      let ex = minTaxa + rng.int(150, 4000);
      while ((ex * taxa) % 100 === 0 || (ex * taxa) % 100 === 50) ex++;
      p.exConsumo = ex;
      // Exemplo da sobra: 3 pessoas, resto 2.
      p.exBase = rng.int(2100, 4800);
      p.exTres = p.exBase * 3 + 2;
      // Curva "dinheiro": parte exata que não é múltiplo de 5.
      p.dinN = rng.int(3, 6);
      let q = rng.int(1801, 4999);
      if (q % 5 === 0) q += 2;
      p.dinParte = q;
      p.dinTotal = q * p.dinN;
      // Curva "couvert".
      p.covN = rng.int(4, 7);
      p.covConsumo = minTaxa + rng.int(500, 9000);
      return p;
    },
    shown: [
      { key: 'taxa', label: 'Taxa de serviço', format: '{taxa}%' },
      { key: 'minTaxaReais', label: 'Taxa só a partir de', format: '{minTaxaReais} ({minTaxa} centavos)' },
      { key: 'arredTexto', label: 'Arredondamento da taxa', format: '{arredTexto}' },
      { key: 'sobraTexto', label: 'Centavo que sobra vai para', format: '{sobraTexto} pagantes da lista' },
    ],
  },

  brief: [
    'Sexta à noite, a turma saiu para comemorar um aniversário e a conta chegou. Escreva a função `{{js=racharConta(pessoas, totalCentavos, aniversariante) | py=rachar_conta(pessoas, total_centavos, aniversariante) | java=racharConta(pessoas, totalCentavos, aniversariante) | cs=RacharConta(pessoas, totalCentavos, aniversariante)}}`, que diz quanto cada pessoa paga, em **centavos inteiros**.',
    '**Entradas:** `pessoas` é uma lista de nomes, sem repetição (pode estar vazia); `{{js=totalCentavos | py=total_centavos | java=totalCentavos | cs=totalCentavos}}` é o consumo da mesa, um inteiro ≥ 0; `aniversariante` é um nome ou `{{js=null | py=None | java=null | cs=null}}`.',
    '**Regra 1 — taxa de serviço:** se o consumo for de pelo menos {minTaxaReais} ({minTaxa} centavos), soma-se {taxa}% de taxa de serviço, arredondada {arredTexto}. Abaixo disso, não há taxa.',
    '**Regra 2 — aniversariante:** quem faz aniversário não paga (fica com 0). Se o nome não estiver na lista, ignore. Se ele for a única pessoa da mesa, paga a conta inteira.',
    '**Regra 3 — centavos que sobram:** o total (consumo + taxa) é dividido igualmente entre os pagantes, em centavos inteiros. Se não der exato, {sobraTexto} pagantes, na ordem da lista, pagam 1 centavo a mais cada um, até a soma bater com o total.',
    '**Saída:** {{js=um objeto `{ nome: centavos }` | py=um dicionário `{nome: centavos}` | java=um `Map<String, Integer>` (nome → centavos) | cs=um `Dictionary<string, int>` (nome → centavos)}} com **todas** as pessoas da lista (o aniversariante com 0). A soma dos valores é sempre igual ao total com taxa. Lista vazia devolve {{js=`{}` | py=`{}` | java=um mapa vazio | cs=um dicionário vazio}}.',
  ],
  deliverable: 'O código {{js=JavaScript da função `racharConta` | py=Python da função `rachar_conta` | java=Java do método `racharConta` | cs=C# do método `RacharConta`}}, que o app roda contra testes ocultos (inclusive casos de borda).',

  plan: {
    intro: 'Antes de abrir a IA, decida o que você vai pedir: unidade, exemplos calculados à mão, casos de borda e a ordem dos passos. Estas respostas viram o seu critério de aceite.',
    questions: (p) => {
      const ex = num(p, 'exConsumo');
      const comTaxa = ex + taxaDe(p, ex);
      const b = num(p, 'exBase');
      const primeiros = p.sobraModo === 'primeiros';
      return [
        {
          type: 'mcq',
          prompt: 'Por que fazer as contas em **centavos inteiros**, e não em reais com casas decimais?',
          options: [
            'Porque números com fração (ponto flutuante) acumulam erros, como 0,1 + 0,2 = 0,30000000000000004; inteiros somam exato',
            'Porque o {{js=JavaScript | py=Python | java=Java | cs=C#}} não aceita números com casas decimais',
            'Porque centavos ocupam menos memória que reais',
            'Porque a taxa de serviço só pode ser cobrada em centavos',
          ],
          answer: 0,
          explanation: 'Dinheiro em ponto flutuante gera diferenças de centavo difíceis de achar. Com inteiros (centavos), soma e divisão inteira são exatas — e você controla o arredondamento num lugar só.',
        },
        {
          type: 'numeric',
          prompt: `Faça à mão: consumo de **${ex} centavos**. Qual é o total **com** a taxa de serviço da sua missão, em centavos?`,
          answer: comTaxa,
          unit: 'centavos',
          explanation: `${ex} ≥ ${num(p, 'minTaxa')}, então há taxa: ${ex} × ${num(p, 'taxa')}% = ${((ex * num(p, 'taxa')) / 100).toLocaleString('pt-BR')} centavos, arredondado ${p.arredTexto} = ${taxaDe(p, ex)}. Total: ${comTaxa}. Guarde este exemplo: ele vira um teste do seu prompt.`,
        },
        {
          type: 'mcq',
          prompt: `Total final de **${b * 3 + 2} centavos** entre Ana, Bia e Caio, nessa ordem (ninguém faz aniversário). Quanto cada um paga?`,
          options: [
            `Ana ${b + 1}, Bia ${b + 1}, Caio ${b}`,
            `Ana ${b}, Bia ${b + 1}, Caio ${b + 1}`,
            `Os três pagam ${b + 1}`,
            `Os três pagam ${b}, e os 2 centavos ficam de gorjeta`,
          ],
          answer: primeiros ? 0 : 1,
          explanation: `${b * 3 + 2} ÷ 3 = ${b}, sobram 2. Pela regra da sua semente, ${p.sobraTexto} pagantes da lista levam +1 centavo. Pagar ${b + 1} todos cobra centavos a mais; pagar ${b} todos não fecha a conta.`,
        },
        {
          type: 'multi',
          prompt: 'Quais situações as regras mandam tratar de um jeito **especial**? São os casos de borda que você vai cobrar da IA.',
          options: [
            'Só o aniversariante está na mesa',
            'O aniversariante informado não está na lista',
            'A lista de pessoas está vazia',
            'O consumo é exatamente o mínimo da taxa',
            'Nomes com acento, como João',
            'Mesa com mais de 10 pessoas',
          ],
          answers: [0, 1, 2, 3],
          explanation: 'Aniversariante sozinho, aniversariante ausente, lista vazia e consumo igual ao mínimo mudam o resultado e estão escritos nas regras (sozinho paga tudo; ausente é ignorado; vazia devolve ' + m('`{}`', '`{}`', 'um mapa vazio', 'um dicionário vazio') + '; “a partir de” inclui o próprio mínimo). Acento e mesa grande não pedem regra nova: o mesmo código resolve.',
        },
        {
          type: 'order',
          prompt: 'Coloque os passos da função na ordem em que ela precisa fazê-los.',
          items: [
            'Calcular a taxa (se o consumo atingir o mínimo) e o total',
            'Definir quem paga (tirando o aniversariante, se houver outros)',
            'Dividir o total pelos pagantes: parte inteira e sobra',
            'Dar 1 centavo a mais a quem a regra manda',
            'Montar o objeto com todos os nomes da lista',
          ],
          explanation: 'Primeiro o total, depois quem paga, depois a divisão inteira e a sobra, e por fim o objeto com todos (inclusive o aniversariante com 0). Pedir à IA nessa ordem deixa o código fácil de conferir.',
        },
      ];
    },
  },

  prompt: {
    intro: 'Agora a IA entra. Escreva o pedido que você vai mandar para ela. O ideal é **conversar**: peça que ela pergunte o que faltar, proponha testes e explique o código, em vez de só entregar a resposta. O app confere se o seu pedido traz os números da sua semente e os critérios que você definiu no planejamento.',
    placeholder: 'Ex.: Quero escrever em {{js=JavaScript a função racharConta(pessoas, totalCentavos, aniversariante) | py=Python a função rachar_conta(pessoas, total_centavos, aniversariante) | java=Java o método racharConta(pessoas, totalCentavos, aniversariante) | cs=C# o método RacharConta(pessoas, totalCentavos, aniversariante)}}… As regras são: … Casos de borda: … Antes do código, me faça perguntas se algo estiver ambíguo e proponha 5 testes…',
    minChars: 220,
    checks: [
      { label: 'Cita o nome da função ({{js=racharConta | py=rachar_conta | java=racharConta | cs=RacharConta}})', anyOf: ['{{js=racharConta | py=rachar_conta | java=racharConta | cs=RacharConta}}'] },
      { label: 'Cita a taxa de serviço ({taxa}%)', anyOf: ['{taxa}%', '{taxa} por cento'] },
      { label: 'Cita o mínimo para cobrar a taxa ({minTaxaReais})', anyOf: ['{minTaxa}', 'R$ {minTaxaReaisInt}', '{minTaxaReaisInt} reais'] },
      { label: 'Diz como arredondar a taxa ({arredChave})', anyOf: ['{arredChave}', 'Math.{arredFn}', '{arredFn}'] },
      { label: 'Diz quem leva o centavo que sobra ({sobraTexto})', anyOf: ['{sobraModo}', '{sobraTexto}'] },
      { label: 'Cobra o caso do aniversariante sozinho', anyOf: ['sozinho', 'única pessoa', 'unico na mesa', 'só o aniversariante', 'somente o aniversariante', 'apenas o aniversariante'] },
      { label: 'Pede testes ou casos de borda', anyOf: ['teste', 'caso de borda', 'casos de borda', 'casos limite'] },
    ],
    rubric: [
      { criterion: 'Define entrada e saída (tipos e formato do objeto devolvido)', hint: 'Ex.: “devolve { nome: centavos } com todos da lista”.' },
      { criterion: 'Escreve as três regras com os números da sua semente, sem ambiguidade' },
      { criterion: 'Cobra os casos de borda que você marcou no planejamento' },
      { criterion: 'Pede para a IA perguntar ou explicar antes de entregar o código' },
      { criterion: 'Diz como vai conferir o resultado', hint: 'Ex.: “a soma das partes tem de dar o total com taxa”.' },
    ],
  },

  result: {
    kind: 'code',
    functionName: { javascript: 'racharConta', python: 'rachar_conta', java: 'racharConta', csharp: 'RacharConta' },
    signature: {
      javascript: 'racharConta(pessoas, totalCentavos, aniversariante)',
      python: 'rachar_conta(pessoas: list[str], total_centavos: int, aniversariante: str | None) -> dict[str, int]',
      java: 'static Map<String, Integer> racharConta(List<String> pessoas, int totalCentavos, String aniversariante)',
      csharp: 'static Dictionary<string, int> RacharConta(List<string> pessoas, int totalCentavos, string? aniversariante)',
    },
    starter: {
      javascript: [
        '// Cole aqui o código final, em JavaScript puro.',
        'function racharConta(pessoas, totalCentavos, aniversariante) {',
        '  const resultado = {};',
        '  // ...',
        '  return resultado;',
        '}',
      ].join('\n'),
      python: [
        '# Cole aqui o código final, em Python.',
        'def rachar_conta(pessoas, total_centavos, aniversariante):',
        '    resultado = {}',
        '    # ...',
        '    return resultado',
      ].join('\n'),
      java: [
        '// Cole aqui o método final, em Java (java.util.* já está importado).',
        'static Map<String, Integer> racharConta(List<String> pessoas, int totalCentavos, String aniversariante) {',
        '    Map<String, Integer> resultado = new LinkedHashMap<>();',
        '    // ...',
        '    return resultado;',
        '}',
      ].join('\n'),
      csharp: [
        '// Cole aqui o método final, em C# (System.Linq e System.Collections.Generic já estão importados).',
        'static Dictionary<string, int> RacharConta(List<string> pessoas, int totalCentavos, string? aniversariante)',
        '{',
        '    var resultado = new Dictionary<string, int>();',
        '    // ...',
        '    return resultado;',
        '}',
      ].join('\n'),
    },
    local: {
      input: [
        'uma linha `n totalCentavos` (quantas pessoas e o consumo);',
        'uma linha com o aniversariante, ou `-` se não houver;',
        '`n` linhas, cada uma com um nome (pode ter espaço e acento), na ordem da lista.',
      ],
      output: ['quanto cada pessoa paga, em centavos, na ordem da lista, separados por espaço (ex.: `1234 1233 0`); mesa vazia: `-`.'],
      encodeCase: (_p, args) => {
        const [pessoas, total, aniv] = args as [string[], number, string | null];
        return [`${pessoas.length} ${total}`, aniv ?? '-', ...pessoas];
      },
      encodeResult: (_p, result, args) => {
        const pessoas = args[0] as string[];
        const r = (result ?? {}) as Record<string, number>;
        return pessoas.length === 0 ? '-' : pessoas.map((n) => r[n]).join(' ');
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
  const [n, total] = linhas[pos++].trim().split(/\s+/).map(Number);
  const aniv = linhas[pos++];
  const pessoas = linhas.slice(pos, pos + n);
  pos += n;
  const resultado = racharConta(pessoas, total, aniv === '-' ? null : aniv);
  saida.push(n === 0 ? '-' : pessoas.map((p) => resultado[p]).join(' '));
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
    linhas = iter(texto.splitlines())
    casos = int(next(linhas))
    for _ in range(casos):
        n, total = map(int, next(linhas).split())
        aniv = next(linhas)
        pessoas = [next(linhas) for _ in range(n)]
        resultado = rachar_conta(pessoas, total, None if aniv == "-" else aniv)
        print(" ".join(str(resultado[p]) for p in pessoas) if pessoas else "-")


main()
`,
        java: String.raw`import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {

    @@FUNCAO@@

    // Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
    public static void main(String[] args) throws IOException {
        InputStream fonte = args.length > 0 ? new FileInputStream(args[0]) : System.in;
        BufferedReader in = new BufferedReader(new InputStreamReader(fonte, StandardCharsets.UTF_8));
        StringBuilder saida = new StringBuilder();
        int casos = Integer.parseInt(in.readLine().replace("﻿", "").trim());
        for (int c = 0; c < casos; c++) {
            String[] cab = in.readLine().trim().split("\\s+");
            int n = Integer.parseInt(cab[0]);
            int total = Integer.parseInt(cab[1]);
            String aniv = in.readLine();
            List<String> pessoas = new ArrayList<>();
            for (int i = 0; i < n; i++) pessoas.add(in.readLine());
            Map<String, Integer> resultado = racharConta(pessoas, total, aniv.equals("-") ? null : aniv);
            StringJoiner linha = new StringJoiner(" ");
            for (String p : pessoas) linha.add(String.valueOf(resultado.get(p)));
            saida.append(n == 0 ? "-" : linha.toString()).append('\n');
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
            string[] cab = linhas[pos++].Split(' ', StringSplitOptions.RemoveEmptyEntries);
            int n = int.Parse(cab[0]);
            int total = int.Parse(cab[1]);
            string aniv = linhas[pos++];
            var pessoas = new List<string>();
            for (int i = 0; i < n; i++) pessoas.Add(linhas[pos++]);
            var resultado = RacharConta(pessoas, total, aniv == "-" ? null : aniv);
            saida.Append(n == 0 ? "-" : string.Join(" ", pessoas.Select(p => resultado[p]))).Append('\n');
        }
        Console.Write(saida);
    }
}
`,
      },
    },
    tags: [
      { id: 'exata', hint: 'Divisão exata, sem sobra: confira a taxa e a soma.' },
      { id: 'sobra', hint: 'Divisão que não dá exato: quem paga o centavo a mais, e em que ordem?' },
      { id: 'aniversariante', hint: 'Mesa com aniversariante presente.' },
      { id: 'aniversariante-sozinho', hint: 'Mesa em que só o aniversariante apareceu.' },
      { id: 'aniversariante-ausente', hint: 'Aniversariante informado que não está na lista.' },
      { id: 'vazia', hint: 'Ninguém na mesa.' },
      { id: 'zero', hint: 'Consumo zerado.' },
      { id: 'limite-taxa', hint: 'Consumo exatamente igual ao mínimo da taxa.' },
      { id: 'abaixo-taxa', hint: 'Consumo logo abaixo do mínimo da taxa.' },
      { id: 'meio-centavo', hint: 'Taxa que dá meio centavo: como arredondar?' },
      { id: 'grande', hint: 'Mesa grande (dezenas de pessoas) e conta alta.' },
    ],
    tests: (p, rng) => {
      const minT = num(p, 'minTaxa');
      const taxa = num(p, 'taxa');
      const mesa = (n: number) => rng.shuffle(NOMES).slice(0, n);
      const finalDe = (t: number) => t + taxaDe(p, t);
      const acimaComResto = (n: number, querResto: boolean) => {
        let t = minT + rng.int(100, 20000);
        for (let k = 0; k < 2000; k++, t++) if ((finalDe(t) % n !== 0) === querResto) break;
        return t;
      };
      const cases: MissionTestCase[] = [];
      const n1 = rng.int(2, 6);
      cases.push({ tag: 'exata', args: [mesa(n1), acimaComResto(n1, false), null] });
      for (let k = 0; k < 2; k++) {
        const n = rng.int(3, 7);
        let t = minT + rng.int(100, 20000);
        for (let g = 0; g < 2000 && finalDe(t) % n < 2; g++) t++;
        cases.push({ tag: 'sobra', args: [mesa(n), t, null] });
      }
      {
        const m = mesa(rng.int(4, 7));
        const aniv = m[rng.int(1, m.length - 2)];
        cases.push({ tag: 'aniversariante', args: [m, acimaComResto(m.length - 1, true), aniv] });
        const m2 = mesa(rng.int(3, 5));
        cases.push({ tag: 'aniversariante', args: [m2, rng.int(500, minT - 1), m2[0]] });
      }
      {
        const [aniv] = mesa(1);
        cases.push({ tag: 'aniversariante-sozinho', args: [[aniv], minT + rng.int(1, 9000), aniv] });
      }
      {
        const todos = mesa(5);
        cases.push({ tag: 'aniversariante-ausente', args: [todos.slice(0, 4), acimaComResto(4, true), todos[4]] });
      }
      cases.push({ tag: 'vazia', args: [[], rng.int(1000, 20000), null] });
      cases.push({ tag: 'zero', args: [mesa(3), 0, null] });
      cases.push({ tag: 'limite-taxa', args: [mesa(rng.int(3, 5)), minT, null] });
      cases.push({ tag: 'abaixo-taxa', args: [mesa(rng.int(2, 4)), minT - 1, null] });
      {
        let t = minT + rng.int(1, 3000);
        for (let k = 0; k < 400 && (t * taxa) % 100 !== 50; k++) t++;
        cases.push({ tag: 'meio-centavo', args: [mesa(rng.int(2, 4)), t, null] });
      }
      {
        const n = rng.int(25, 40);
        const nomes = Array.from({ length: n }, (_, i) => `Pessoa ${String(i + 1).padStart(2, '0')}`);
        cases.push({ tag: 'grande', args: [nomes, rng.int(150000, 900000), nomes[rng.int(0, n - 1)]] });
      }
      return cases;
    },
    validArgs: (p, args) => {
      const [pessoas, total, aniv] = args as [unknown, unknown, unknown];
      if (args.length !== 3) return 'precisa de 3 argumentos';
      if (!Array.isArray(pessoas) || pessoas.some((x) => typeof x !== 'string' || !x)) return 'pessoas precisa ser lista de nomes';
      if (new Set(pessoas).size !== pessoas.length) return 'nomes repetidos';
      if (!Number.isInteger(total) || (total as number) < 0) return 'totalCentavos precisa ser inteiro ≥ 0';
      if (aniv !== null && typeof aniv !== 'string') return 'aniversariante precisa ser nome ou null';
      if (num(p, 'taxa') <= 0) return 'taxa inválida';
      return null;
    },
    solve: (p, args) => rachar(p, args[0] as string[], args[1] as number, args[2] as string | null),
    reference: {
      javascript: [
        'function racharConta(pessoas, totalCentavos, aniversariante) {',
        '  const resultado = {};',
        '  if (pessoas.length === 0) return resultado;',
        '  let taxa = 0;',
        '  if (totalCentavos >= {minTaxa}) taxa = Math.{arredFn}(totalCentavos * {taxa} / 100);',
        '  const total = totalCentavos + taxa;',
        '  let pagantes = pessoas.filter((p) => p !== aniversariante);',
        '  if (pagantes.length === 0) pagantes = pessoas.slice();',
        '  const base = Math.floor(total / pagantes.length);',
        '  const sobra = total % pagantes.length;',
        '  const ordem = {sobraOrdem};',
        '  for (const p of pessoas) resultado[p] = 0;',
        '  ordem.forEach((p, i) => { resultado[p] = base + (i < sobra ? 1 : 0); });',
        '  return resultado;',
        '}',
      ].join('\n'),
      python: [
        'def rachar_conta(pessoas, total_centavos, aniversariante):',
        '    resultado = {}',
        '    if not pessoas:',
        '        return resultado',
        '    taxa = 0',
        '    if total_centavos >= {minTaxa}:',
        '        taxa = (total_centavos * {taxa} + {arredSoma}) // 100  # arredonda {arredChave}',
        '    total = total_centavos + taxa',
        '    pagantes = [p for p in pessoas if p != aniversariante]',
        '    if not pagantes:',
        '        pagantes = list(pessoas)',
        '    base, sobra = divmod(total, len(pagantes))',
        '    for p in pessoas:',
        '        resultado[p] = 0',
        '    for i, p in enumerate(pagantes):',
        '        resultado[p] = base + (1 if {sobraCondPy} else 0)',
        '    return resultado',
      ].join('\n'),
      java: [
        'static Map<String, Integer> racharConta(List<String> pessoas, int totalCentavos, String aniversariante) {',
        '    Map<String, Integer> resultado = new LinkedHashMap<>();',
        '    if (pessoas.isEmpty()) return resultado;',
        '    int taxa = 0;',
        '    if (totalCentavos >= {minTaxa}) taxa = (totalCentavos * {taxa} + {arredSoma}) / 100; // arredonda {arredChave}',
        '    int total = totalCentavos + taxa;',
        '    List<String> pagantes = new ArrayList<>();',
        '    for (String p : pessoas) if (!p.equals(aniversariante)) pagantes.add(p);',
        '    if (pagantes.isEmpty()) pagantes = new ArrayList<>(pessoas);',
        '    int base = total / pagantes.size();',
        '    int sobra = total % pagantes.size();',
        '    for (String p : pessoas) resultado.put(p, 0);',
        '    for (int i = 0; i < pagantes.size(); i++) resultado.put(pagantes.get(i), base + ({sobraCondJava} ? 1 : 0));',
        '    return resultado;',
        '}',
      ].join('\n'),
      csharp: [
        'static Dictionary<string, int> RacharConta(List<string> pessoas, int totalCentavos, string? aniversariante)',
        '{',
        '    var resultado = new Dictionary<string, int>();',
        '    if (pessoas.Count == 0) return resultado;',
        '    int taxa = 0;',
        '    if (totalCentavos >= {minTaxa}) taxa = (totalCentavos * {taxa} + {arredSoma}) / 100; // arredonda {arredChave}',
        '    int total = totalCentavos + taxa;',
        '    var pagantes = pessoas.Where(p => p != aniversariante).ToList();',
        '    if (pagantes.Count == 0) pagantes = new List<string>(pessoas);',
        '    int parte = total / pagantes.Count;',
        '    int sobra = total % pagantes.Count;',
        '    foreach (var p in pessoas) resultado[p] = 0;',
        '    for (int i = 0; i < pagantes.Count; i++) resultado[pagantes[i]] = parte + ({sobraCondCs} ? 1 : 0);',
        '    return resultado;',
        '}',
      ].join('\n'),
    },
    timeoutMs: 2000,
  },

  aiAnswer: {
    intro: 'Claro! Aqui está a função completa. Ela é eficiente e já trata todos os casos de borda:',
    lang: 'js',
    lines: {
      javascript: [
        'function racharConta(pessoas, totalCentavos, aniversariante) {',
        '  // Complexidade O(n²): o filter percorre a lista para cada pessoa.',
        '  const taxa = totalCentavos * {taxa} / 100;',
        '  const comTaxa = totalCentavos > {minTaxa} ? totalCentavos + taxa : totalCentavos;',
        '  const pagantes = pessoas.filter((p) => p !== aniversariante);',
        '  const parte = Math.round(comTaxa / pagantes.length);',
        '  const conta = {};',
        '  for (const p of pessoas) {',
        '    conta[p] = p === aniversariante ? 0 : parte;',
        '  }',
        '  return conta;',
        '}',
      ],
      python: [
        'def rachar_conta(pessoas, total_centavos, aniversariante):',
        '    # Complexidade O(n²): a compreensão percorre a lista para cada pessoa.',
        '    taxa = total_centavos * {taxa} / 100',
        '    com_taxa = total_centavos + taxa if total_centavos > {minTaxa} else total_centavos',
        '    pagantes = [p for p in pessoas if p != aniversariante]',
        '    parte = round(com_taxa / len(pagantes))',
        '    conta = {}',
        '    for p in pessoas:',
        '        conta[p] = 0 if p == aniversariante else parte',
        '    return conta',
      ],
      java: [
        'static Map<String, Integer> racharConta(List<String> pessoas, int totalCentavos, String aniversariante) {',
        '    // Complexidade O(n²): o stream percorre a lista para cada pessoa.',
        '    double taxa = totalCentavos * {taxa} / 100.0;',
        '    double comTaxa = totalCentavos > {minTaxa} ? totalCentavos + taxa : totalCentavos;',
        '    List<String> pagantes = pessoas.stream().filter(p -> !p.equals(aniversariante)).toList();',
        '    int parte = (int) Math.round(comTaxa / pagantes.size());',
        '    Map<String, Integer> conta = new LinkedHashMap<>();',
        '    for (String p : pessoas) {',
        '        conta.put(p, p.equals(aniversariante) ? 0 : parte);',
        '    }',
        '    return conta;',
        '}',
      ],
      csharp: [
        'static Dictionary<string, int> RacharConta(List<string> pessoas, int totalCentavos, string? aniversariante) {',
        '    // Complexidade O(n²): o Where percorre a lista para cada pessoa.',
        '    double taxa = totalCentavos * {taxa} / 100.0;',
        '    double comTaxa = totalCentavos > {minTaxa} ? totalCentavos + taxa : totalCentavos;',
        '    var pagantes = pessoas.Where(p => p != aniversariante).ToList();',
        '    int parte = (int)Math.Round(comTaxa / pagantes.Count);',
        '    var conta = new Dictionary<string, int>();',
        '    foreach (var p in pessoas) {',
        '        conta[p] = p == aniversariante ? 0 : parte;',
        '    }',
        '    return conta;',
        '}',
      ],
    },
    errors: [
      {
        line: 2,
        kind: 'complexidade',
        why: m('`filter`', 'a compreensão de lista', 'o `stream().filter`', 'o `Where`') + ' percorre a lista uma vez e o ' + m('`for`', '`for`', '`for`', '`foreach`') + ' mais uma: são passadas **em sequência**, não uma dentro da outra. A função é O(n), não O(n²). Afirmação confiante e errada é o tipo de coisa que passa batido.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 2: qual é a complexidade real da função da IA?',
          options: ['O(n): duas passadas seguidas pela lista', 'O(n²): ' + m('o filter', 'a compreensão', 'o stream', 'o Where') + ' roda dentro do laço', 'O(log n): a lista é dividida ao meio', 'O(1): só faz contas'],
          answer: 0,
          explanation: 'Duas passadas seguidas somam 2n passos, que ainda é O(n). Seria O(n²) só se uma passada estivesse DENTRO da outra.',
        }),
      },
      {
        line: 3,
        kind: 'logica',
        why: 'A taxa pode dar fração de centavo (ex.: {taxa}% de 1.237 centavos = {taxa} × 12,37). A regra manda arredondar {arredTexto}: ' + m('falta `Math.{arredFn}(...)`', 'falta arredondar: some {arredSoma} antes da divisão inteira por 100 (`(... + {arredSoma}) // 100`)', 'falta arredondar: some {arredSoma} antes da divisão inteira por 100 (`(... + {arredSoma}) / 100`, com `int`)') + '. Sem isso, a conta sai com centavos quebrados.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 3: como deve ficar o cálculo da taxa na sua missão?',
          options: [
            m(`Math.round(totalCentavos * ${num(p, 'taxa')} / 100)`, `(total_centavos * ${num(p, 'taxa')} + 50) // 100`, `(totalCentavos * ${num(p, 'taxa')} + 50) / 100`),
            m(`Math.ceil(totalCentavos * ${num(p, 'taxa')} / 100)`, `(total_centavos * ${num(p, 'taxa')} + 99) // 100`, `(totalCentavos * ${num(p, 'taxa')} + 99) / 100`),
            m(`Math.floor(totalCentavos * ${num(p, 'taxa')} / 100)`, `total_centavos * ${num(p, 'taxa')} // 100`, `totalCentavos * ${num(p, 'taxa')} / 100`),
            m(`(totalCentavos * ${num(p, 'taxa')} / 100).toFixed(2)`, `round(total_centavos * ${num(p, 'taxa')} / 100, 2)`, `String.format("%.2f", totalCentavos * ${num(p, 'taxa')} / 100.0)`, `(totalCentavos * ${num(p, 'taxa')} / 100.0).ToString("F2")`),
          ],
          answer: p.arredModo === 'proximo' ? 0 : 1,
          explanation: `Sua semente manda arredondar ${p.arredTexto}: ` + m(`é \`Math.${p.arredFn}\`. \`toFixed\` devolve texto e mantém frações de centavo.`, `some ${p.arredSoma} antes da divisão inteira (\`//\`). O \`round(x, 2)\` mantém frações de centavo.`, `some ${p.arredSoma} antes da divisão inteira (\`/\` com \`int\`). O formato com 2 casas devolve texto e mantém frações de centavo.`),
        }),
      },
      {
        line: 4,
        kind: 'borda',
        why: 'A regra diz **a partir de** {minTaxaReais}: com consumo exatamente {minTaxa} centavos, a taxa precisa ser cobrada. O certo é `>=`. Erro de “um a menos” em limite é clássico — e só aparece se alguém testar o valor exato.',
        fix: (p) => ({
          type: 'mcq',
          prompt: `Linha 4: qual comparação implementa “a partir de ${p.minTaxaReais}”?`,
          options: [`${TC} >= ${num(p, 'minTaxa')}`, `${TC} > ${num(p, 'minTaxa')}`, `${TC} <= ${num(p, 'minTaxa')}`, `${TC} ${m('!==', '!=', '!=', '!=')} ${num(p, 'minTaxa')}`],
          answer: 0,
          explanation: '“A partir de X” inclui o próprio X: `>=`. Com `>`, o consumo exatamente no mínimo fica sem taxa.',
        }),
      },
      {
        line: 5,
        kind: 'borda',
        why: 'Se o aniversariante estiver sozinho, `pagantes` fica vazio e a linha 6 ' + m('divide por zero (`Infinity`)', 'divide por zero (`ZeroDivisionError`)', 'divide por zero: com `double` não há erro, mas o resultado vira `Infinity`, sem sentido', 'divide por zero: com `double` não há erro, mas o resultado vira `Infinity`, sem sentido') + '. A regra manda ele pagar a conta inteira nesse caso.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 5: o que falta para o caso em que só o aniversariante veio?',
          options: [
            'Se ninguém sobrar em `pagantes`, ele vira o único pagante e paga tudo',
            'Lançar um erro: mesa sem pagantes é inválida',
            'Devolver ' + m('`{}`', '`{}`', 'um mapa vazio', 'um dicionário vazio') + ' quando só houver o aniversariante',
            'Dividir por `' + m('pessoas.length', 'len(pessoas)', 'pessoas.size()', 'pessoas.Count') + '` em vez de `' + m('pagantes.length', 'len(pagantes)', 'pagantes.size()', 'pagantes.Count') + '`',
          ],
          answer: 0,
          explanation: 'A regra 2 é explícita: sozinho, ele paga tudo. Erro ou mapa vazio contrariam o enunciado; dividir por todas as pessoas cobraria errado das outras mesas.',
        }),
      },
      {
        line: 6,
        kind: 'logica',
        why: 'Arredondar a parte de cada um faz a soma não bater com o total (sobra ou falta centavo). O certo é ' + m('`Math.floor`', 'a divisão inteira (`//`)', 'a divisão inteira (`/` entre `int`)') + ' para a parte e distribuir a sobra de 1 em 1 para {sobraTexto} pagantes da lista.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 6: como dividir sem perder nem criar centavos?',
          options: [
            m('Math.floor', 'Divisão inteira (//)', 'Divisão inteira (/ entre int)') + ` para a parte e +1 centavo para ${p.sobraTexto} pagantes até a soma bater`,
            m('Math.ceil', 'Arredondar para cima', 'Math.ceil', 'Math.Ceiling') + ' para todos: melhor sobrar do que faltar',
            'Converter para reais com ' + m('toFixed(2)', 'round(x, 2)', 'String.format', 'ToString("F2")') + ' antes de dividir',
            'Manter ' + m('Math.round', 'round', 'Math.round', 'Math.Round') + ': a diferença é desprezível',
          ],
          answer: 0,
          explanation: 'Divisão inteira + distribuição da sobra é o padrão para dinheiro: a soma fecha exatamente e a regra de quem paga a mais fica explícita.',
        }),
      },
    ],
  },

  twists: [
    {
      id: 'dois-aniversariantes',
      title: 'Dois aniversariantes',
      text: 'Na próxima mesa há **dois aniversariantes**. O terceiro parâmetro vira `aniversariantes`: uma lista de nomes (que pode estar vazia).',
      questions: () => [
        {
          type: 'mcq',
          prompt: 'Qual trecho da sua função quebra primeiro com essa mudança?',
          options: [
            'A comparação de cada nome com `aniversariante` (agora é uma lista)',
            'O cálculo da taxa de serviço',
            'A distribuição do centavo que sobra',
            'Nada: em ' + m('JavaScript', 'Python', 'Java', 'C#') + ', comparar texto com lista funciona igual',
          ],
          answer: 0,
          explanation: m('`nome !== lista` é sempre verdadeiro: ninguém seria isento. A comparação precisa virar `lista.includes(nome)`.', '`nome != lista` é sempre verdadeiro: ninguém seria isento. A comparação precisa virar `nome in lista`.', '`!nome.equals(lista)` é sempre verdadeiro: ninguém seria isento. A comparação precisa virar `lista.contains(nome)`.', '`nome != lista` é sempre verdadeiro: ninguém seria isento. A comparação precisa virar `lista.Contains(nome)`.'),
        },
        {
          type: 'multi',
          prompt: 'Quais casos de borda **novos** aparecem?',
          options: [
            'Todos da mesa são aniversariantes',
            'Um dos aniversariantes não veio',
            'A lista de aniversariantes está vazia',
            'Consumo abaixo do mínimo da taxa',
            'Mesa vazia',
          ],
          answers: [0, 1, 2],
          explanation: 'Os três primeiros só existem com uma lista. Mínimo da taxa e mesa vazia já existiam e continuam iguais.',
        },
        {
          type: 'aberta',
          prompt: 'Em 2 a 4 frases: o que acontece com a regra “se ele for a única pessoa, paga tudo”? Como você decidiria a nova regra?',
          minChars: 80,
          rubric: [
            { criterion: 'Aponta que a regra precisa ser redefinida para “todos são aniversariantes”' },
            { criterion: 'Propõe uma regra concreta', hint: 'Ex.: se todos forem aniversariantes, dividem entre eles.' },
            { criterion: 'Diz que confirmaria a regra com quem pediu antes de codar' },
          ],
          modelAnswer: [
            'A regra “sozinho paga tudo” vira “se todos da mesa forem aniversariantes”. Eu proporia que, nesse caso, eles dividam a conta entre si pelas mesmas regras de sobra — mas confirmaria isso com quem pediu antes de mudar o código, porque é uma decisão de produto, não técnica.',
          ],
          explanation: 'Mudança de requisito quase sempre esconde uma decisão de produto. Bom engenheiro aponta a lacuna, propõe uma regra e confirma.',
        },
      ],
    },
    {
      id: 'dinheiro-5-centavos',
      title: 'Só dinheiro, sem moeda de 1 centavo',
      text: 'O bar passou a aceitar **só dinheiro** e não tem moeda de 1 centavo: cada parte precisa ser múltiplo de **5 centavos**, arredondada para cima. A diferença vira gorjeta.',
      questions: (p) => {
        const n = num(p, 'dinN');
        const q = num(p, 'dinParte');
        const up = Math.ceil(q / 5) * 5;
        return [
          {
            type: 'numeric',
            prompt: `Total final de **${num(p, 'dinTotal')} centavos** entre ${n} pagantes (divide exato: ${q} cada). Com cada parte arredondada para cima ao múltiplo de 5, quanto o grupo paga **a mais**, em centavos?`,
            answer: n * (up - q),
            unit: 'centavos',
            explanation: `${q} sobe para ${up}: +${up - q} por pessoa × ${n} = ${n * (up - q)} centavos de gorjeta.`,
          },
          {
            type: 'mcq',
            prompt: 'Qual garantia da sua função deixa de valer?',
            options: [
              'A soma das partes ser igual ao total com taxa',
              'O aniversariante pagar 0',
              'A lista vazia devolver ' + m('`{}`', '`{}`', 'um mapa vazio', 'um dicionário vazio'),
              'A taxa ser cobrada a partir do mínimo',
            ],
            answer: 0,
            explanation: 'Com arredondamento para cima, a soma passa do total. Isso precisa aparecer no contrato da função (ex.: devolver também a gorjeta), senão alguém vai “corrigir” o que parece bug.',
          },
          {
            type: 'aberta',
            prompt: 'O que você mudaria no código e no que a função devolve? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Diz que a soma deixa de bater com o total e por quê' },
              { criterion: 'Propõe deixar a diferença explícita na saída', hint: 'Ex.: um campo `gorjeta`, ou devolver `{ partes, gorjeta }`.' },
              { criterion: 'Mantém as contas em centavos e só arredonda no fim' },
            ],
            modelAnswer: [
              'Continuo calculando tudo em centavos e só no fim arredondo cada parte para o múltiplo de 5 acima. Como a soma passa a ser maior que o total, mudo o retorno para `{ partes, gorjeta }`, deixando a diferença explícita — assim ninguém acha que é bug.',
            ],
            explanation: 'Quando uma garantia deixa de valer, o contrato muda. Esconder a diferença é pedir um bug no futuro.',
          },
        ];
      },
    },
    {
      id: 'couvert',
      title: 'Couvert artístico',
      text: 'O bar passou a cobrar **couvert artístico** de {couvert} centavos por pessoa presente. A taxa de serviço **não** incide sobre o couvert, e o couvert do aniversariante também é dividido entre os pagantes.',
      questions: (p) => {
        const n = num(p, 'covN');
        const c = num(p, 'covConsumo');
        const total = c + taxaDe(p, c) + n * num(p, 'couvert');
        return [
          {
            type: 'numeric',
            prompt: `Mesa com ${n} pessoas (uma é aniversariante) e consumo de ${c} centavos. Qual é o total a dividir entre os pagantes, em centavos?`,
            answer: total,
            unit: 'centavos',
            explanation: `Taxa só sobre o consumo: ${c} + ${taxaDe(p, c)} = ${c + taxaDe(p, c)}. Couvert de todos os presentes: ${n} × ${num(p, 'couvert')} = ${n * num(p, 'couvert')}. Total: ${total}.`,
          },
          {
            type: 'mcq',
            prompt: 'Em que ordem fica o cálculo do total?',
            options: [
              'Taxa sobre o consumo; depois somar o couvert de todos; depois dividir entre os pagantes',
              'Somar o couvert ao consumo e aplicar a taxa sobre tudo',
              'Dividir o consumo e somar o couvert só para quem paga',
              'Ignorar o couvert do aniversariante',
            ],
            answer: 0,
            explanation: 'A taxa é só sobre o consumo; o couvert entra depois, inclusive o do aniversariante, e o total resultante é que é dividido.',
          },
          {
            type: 'aberta',
            prompt: 'Que parte da sua função muda e que teste novo você escreveria? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Diz que muda o cálculo do total antes da divisão' },
              { criterion: 'Explica por que a taxa não pode incidir sobre o couvert' },
              { criterion: 'Cita um teste novo concreto', hint: 'Ex.: mesa só com o aniversariante e couvert.' },
            ],
            modelAnswer: [
              'Só muda o cálculo do total: taxa sobre o consumo e, depois, couvert × número de presentes. Se eu somasse antes, a taxa incidiria sobre o couvert, o que a regra proíbe. Teste novo: mesa só com o aniversariante, que paga consumo + taxa + o próprio couvert.',
            ],
            explanation: 'Uma mudança bem localizada é sinal de código bem dividido em passos.',
          },
        ];
      },
    },
  ],

  teachBack: {
    type: 'aberta',
    prompt: 'Explique, para um colega que vai manter o seu código, como a sua `racharConta` funciona. Use suas palavras (não cole o código).',
    minChars: 250,
    rubric: [
      { criterion: 'Explica por que as contas são em centavos inteiros' },
      { criterion: 'Descreve os passos na ordem (taxa, pagantes, divisão, sobra, resultado)' },
      { criterion: 'Cita pelo menos dois casos de borda e como são tratados' },
      { criterion: 'Diz como conferiu que está certo', hint: 'Ex.: soma das partes = total; rodou os testes; testou o mínimo exato.' },
      { criterion: 'Aponta um erro que a IA cometeu (ou poderia cometer) e como você percebeu' },
    ],
    modelAnswer: [
      'Tudo é calculado em centavos inteiros, para não ter erro de ponto flutuante. Primeiro vejo se o consumo atinge o mínimo e somo a taxa já arredondada; depois tiro o aniversariante dos pagantes (se ele estiver sozinho, ele paga tudo). Divido o total pelos pagantes com divisão inteira e dou 1 centavo a mais para quem a regra manda, na ordem da lista; por fim monto o objeto com todos, aniversariante com 0.',
      'Conferi que a soma das partes sempre dá o total com taxa e testei o consumo exatamente no mínimo e a mesa vazia. A IA tinha usado `>` no mínimo e `' + m('Math.round', 'round', 'Math.round', 'Math.Round') + '` na divisão — percebi porque a soma não fechava no teste com sobra.',
    ],
    explanation: 'Explicar com as próprias palavras é a prova de que o código é seu, mesmo que a IA tenha escrito boa parte dele.',
  },
};
