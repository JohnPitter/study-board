# Guia de conteúdo — Study Board

O contrato exato está em `src/content/types.ts` (cada campo tem JSDoc). Este guia é o resumo prático.
A fase de referência completa é `src/content/pensamento/f1.ts`: copie a estrutura dela.

## Onde escrever (para não colidir com outros agentes)

- Edite **só** o seu arquivo de fase: `src/content/<disciplina>/fN.ts` (`export const phase: Phase`).
- Não edite `src/content/index.ts`, `types.ts`, `<disciplina>/index.ts` nem a UI. Os 18 arquivos de fase já existem e já estão registrados.
- Para publicar uma fase: troque `status: 'em-breve'` por `status: 'pronto'` (ou remova o campo), preencha `lessons` e `challenge`.
- Rode `npm run validate` (conteúdo), `npm run check` (tipos) e abra `npm run dev` para ver.

## Regras de ids

| Item | Formato | Exemplo |
|---|---|---|
| Fase | `<disciplina>-f<N>` | `system-design-f2` |
| Lição | slug **único no app inteiro**, com prefixo | `pensamento-...`, `algoritmos-...`, `sd-...`, `sp-...` |
| Nó de `flow` / `tree` | único dentro do visual; **mantenha o mesmo id entre passos** para animar | `api`, `db` |

## Esqueleto de uma fase

```ts
import type { Phase } from '../types';

export const phase: Phase = {
  id: 'algoritmos-f1',
  title: 'Fundamentos (Big-O, memória, recursão)',
  summary: '…',
  status: 'pronto',
  lessons: [
    {
      id: 'algoritmos-big-o',
      title: 'Big-O sem medo',
      minutes: 10,
      level: 'Iniciante',            // 'Iniciante' | 'Intermediário' | 'Avançado'
      summary: 'Uma frase.',
      objectives: ['Explicar …', 'Comparar …', 'Reconhecer …'],
      steps: [
        {
          title: 'Título curto',      // vira "Próximo: <título>"
          kind: 'conceito',           // conceito | problema | exemplo | pratica | resumo
          body: ['Parágrafo com **negrito** e `código`.', 'Outro parágrafo.'],
          callout: { label: 'IDEIA-CHAVE', text: '…' },   // ou 'REPARE'
          visual: { /* ver abaixo */ },
          check: { /* questão opcional, não vale nota */ },
        },
      ],
    },
  ],
  challenge: { title: 'Desafio: …', intro: '…', passPercent: 70, questions: [/* 8 a 12 */] },
};
```

Passos sem `visual` repetem o visual do passo anterior. Passos seguidos com o **mesmo tipo** de visual animam a troca
(destaques, estados, valores) — prefira um visual-base em uma função/constante e varie só o estado (veja `trocoIo` e
`deliveryTree` no f1).

## Visuais (exemplos mínimos)

Todos são renderizados em `#/dev/galeria` (amostras em `src/dev/samples.ts`). O palco tem de ~300 px (celular) a ~800 px.

```ts
{ type: 'flow',
  nodes: [{ id: 'app', label: 'App', kind: 'client', x: 12, y: 50 }, { id: 'api', label: 'API', kind: 'server', x: 50, y: 50 }],
  edges: [{ from: 'app', to: 'api', label: 'GET /x', dashed: false }],
  activeNodes: ['api'], activeEdges: ['app>api'],
  packets: [{ edge: 'app>api', label: 'req', color: 'coral' }],
  badges: [{ node: 'api', text: '120 ms', tone: 'warn' }] }
// x,y = CENTRO do nó em 0–100. Use x 10–90, y 20–80. Máx. ~5 nós por linha; alterne y (ex.: 28/72) se os nós ficarem perto.
// kind: client | server | db | queue | cache | service | user | box ; icon opcional (nome lucide de src/ui/icons.ts)

{ type: 'code', lang: 'pseudo', code: 'x ← 1\nescreva x', highlight: [2],
  vars: [{ name: 'x', value: '1', changed: true }], output: ['1'], note: 'opcional' }
// lang: pseudo | js | ts | python | sql | text. Até ~18 linhas e ~45 colunas (com memória ao lado).

{ type: 'array', cells: [{ value: 3, state: 'done' }, { value: 8, state: 'active' }], pointers: [{ index: 1, label: 'i' }],
  caption: '…', rows: [{ label: 'depois', cells: [{ value: 3 }] }] }
// state: default | active | done | dim | match. Até ~12 células.

{ type: 'chart', kind: 'line', xLabel: 'n', yLabel: 'passos',
  series: [{ name: 'O(n)', points: [[0, 0], [4, 4]] }], markers: [{ x: 2, label: 'deploy' }] }
{ type: 'chart', kind: 'bar', categories: ['seg', 'ter'], series: [{ name: 'pedidos', values: [120, 180] }] }

{ type: 'logs', lines: [{ ts: '12:00:01', level: 'ERROR', msg: 'timeout', fields: { ms: '3000' }, highlight: true }] }

{ type: 'metrics', tiles: [{ label: 'p95', value: 840, unit: 'ms', tone: 'bad', delta: '+300 ms' }],
  chart: { kind: 'line', series: [{ name: 'p95', points: [[0, 500], [1, 840]] }] } }

{ type: 'timeline', unit: 'ms', lanes: [{ label: 'API', segments: [{ start: 0, end: 50, label: 'handler', tone: 'green' }] }] }

{ type: 'table', columns: ['A', 'B'], rows: [['1', '2']], highlightRows: [0], highlightCols: [1], caption: '…' }

{ type: 'tree', nodes: [{ id: 'r', label: '8' }, { id: 'a', label: '3', parent: 'r', state: 'active' }], caption: '…' }
// exatamente 1 raiz; rótulos de até ~10 caracteres; até ~7 folhas.
// árvore binária: em FILHO ÚNICO use `side: 'left' | 'right'` no nó (desloca como se houvesse irmão invisível; heap: sempre 'left').

{ type: 'compare', left: { title: 'Síncrono', points: ['…'], tone: 'violet' }, right: { title: 'Assíncrono', points: ['…'] } }

{ type: 'io', inputs: [{ label: 'compra', value: 'R$ 37,00' }], process: 'troco =\npago − compra',
  outputs: [{ label: 'troco', value: 'R$ 13,00' }], active: 'process' }
```

Tons: `Tone = green | coral | violet | orange | ink`; `StatusTone = ok | warn | bad | info`.

Ícones disponíveis (`Discipline.icon`, `FlowNode.icon`; nomes do lucide.dev): `activity`, `alarm-clock`, `archive`,
`arrow-right-left`, `badge-check`, `bar-chart`, `bell`, `binary`, `bot`, `box`, `boxes`, `braces`, `brain`, `bug`,
`calculator`, `calendar`, `car`, `chart-line`, `circle-dollar-sign`, `clipboard-list`, `clock`, `cloud`, `code`, `coffee`,
`cog`, `cpu`, `credit-card`, `database`, `database-zap`, `file-code`, `file-text`, `filter`, `flame`, `footprints`, `gauge`,
`git-branch`, `git-fork`, `globe`, `hard-drive`, `hash`, `inbox`, `key-round`, `layers`, `layout-grid`, `lightbulb`,
`list-checks`, `list-ordered`, `lock`, `log-in`, `mail`, `map`, `memory-stick`, `message-square`, `monitor`, `network`,
`package`, `puzzle`, `radio`, `receipt`, `refresh-cw`, `repeat`, `rocket`, `route`, `router`, `scale`, `search`, `send`,
`server`, `shield`, `shield-check`, `shopping-cart`, `shuffle`, `sigma`, `signal`, `siren`, `smartphone`, `split`,
`square-terminal`, `store`, `table`, `target`, `terminal`, `timer`, `trending-up`, `triangle-alert`, `truck`, `user`,
`users`, `utensils`, `wallet`, `waypoints`, `workflow`, `wrench`, `zap`. Nome desconhecido = ícone genérico + aviso no validador
(não edite `icons.ts` em paralelo; peça ao coordenador).

## Questões (exemplos mínimos)

```ts
{ type: 'mcq', prompt: '…', options: ['A', 'B', 'C'], answer: 1, explanation: '…' }            // answer: índice 0-based
{ type: 'multi', prompt: '…', options: ['A', 'B', 'C', 'D'], answers: [0, 2], explanation: '…' }
{ type: 'output', prompt: 'O que escreve?', code: 'x ← 2\nescreva x', answer: '2', accept: ['dois'], explanation: '…' }
// comparação: trim + espaços colapsados + sem diferenciar maiúsculas; um par de aspas (' " `) envolvendo a resposta digitada é ignorado;
// vírgula ≡ ponto decimal só quando os dois lados são número puro ("0,01" == "0.01"; a lista "1,9" continua lista)
{ type: 'order', prompt: '…', items: ['1º', '2º', '3º'], explanation: '…' }                     // itens NA ORDEM CERTA (2–7)
{ type: 'numeric', prompt: '…', answer: 12.5, tolerancePercent: 0, unit: 'R$', explanation: '…' } // aceita "12,5"
{ type: 'bugline', prompt: '…', code: 'a ← 1\nb ← a / 0', answer: 2, explanation: '…' }        // linha 1-based
```
`mcq` e `multi` aceitam `code?` opcional (exibido acima das opções). O `code` das questões é sempre colorido como
pseudocódigo (não há campo `lang` em questões). Em `numeric`, "1.200" é lido como mil e duzentos (milhar pt-BR) e
"1,5"/"1.5" como decimal: evite respostas com exatamente 3 casas decimais. `chart` de barras: use `categories` + `values`.

## Regras de qualidade

1. **Português do Brasil**, acentuação correta, tom direto, exemplos concretos do cotidiano brasileiro (Pix, padaria, delivery, ônibus…).
2. Lições com **6 a 8 passos**, 1–3 parágrafos curtos por passo. Comece com um problema concreto, termine com `resumo`.
3. Pelo menos um passo `pratica` com `check` por lição. `check` nunca bloqueia o avanço.
4. Desafio: **8 a 12 questões**, pelo menos **4 tipos** diferentes, `explanation` que ensina o porquê (não só "a resposta é B").
5. **Confira cada gabarito à mão**: índices 0-based em `mcq`/`multi`, linha 1-based em `bugline`, conta refeita em `numeric`/`output`.
6. Distratores plausíveis; sem "todas as anteriores"; uma única resposta defensável em `mcq` e em `order`.
7. Visual em quase todo passo, reaproveitando o mesmo visual com estados diferentes. Nada de texto longo dentro de nós/células.
8. Conteúdo original. Não copie textos, código ou figuras de outros sites/livros.
9. `npm run validate` precisa passar sem erros (avisos: leia e decida).

## O que o validador confere (`npm run validate`)

Ids únicos (disciplina, fase, lição) e no formato slug; fase pronta com ≥ 1 lição e desafio de 8–12 questões;
`answer`/`answers` dentro de `options`; `bugline.answer` ≤ nº de linhas; `order` com ≥ 2 itens sem repetição;
`highlight` dentro do código; arestas, `activeNodes`, `activeEdges`, `packets` e `badges` do `flow` apontando para o que existe;
`tree` com 1 raiz e pais existentes; `table` com linhas do tamanho das colunas; `timeline` com `start < end`;
`chart` com `values` alinhados às `categories`; ícones existentes em `src/ui/icons.ts` (aviso).
