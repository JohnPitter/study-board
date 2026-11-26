# Guia de conteúdo — Study Board

O contrato exato está em `src/content/types.ts` (cada campo tem JSDoc). Este guia é o resumo prático.
A fase de referência completa é `src/content/pensamento/f1.ts`: copie a estrutura dela.

## Onde escrever (para não colidir com outros agentes)

- Edite **só** o seu arquivo de fase: `src/content/<disciplina>/fN.ts` (`export const phase: Phase`).
- Não edite `src/content/index.ts`, `types.ts`, `<disciplina>/index.ts` nem a UI. Os arquivos de fase de cada trilha já existem e já estão registrados (fases sem conteúdo usam `status: 'em-breve'`).
- Para publicar uma fase: troque `status: 'em-breve'` por `status: 'pronto'` (ou remova o campo), preencha `lessons` e `challenge`.
- Rode `npm run validate` (conteúdo), `npm run check` (tipos) e abra `npm run dev` para ver.
- O app carrega cada trilha sob demanda (um chunk por trilha) e usa um **manifesto leve** gerado do conteúdo
  (`src/content/manifest.generated.ts`: ids, títulos, contagens). Ele é regenerado sozinho em `npm run dev`,
  `npm run build` e `npm run check` (ou à mão com `npm run manifest`) — commite o arquivo junto com a fase.
  O `npm run validate` falha se o manifesto divergir do conteúdo. Nunca edite o manifesto à mão.
- Trilha nova (raro): registre-a em `src/content/full.ts` e em `src/content/chunks.ts` e rode `npm run manifest`.

## Regras de ids

| Item | Formato | Exemplo |
|---|---|---|
| Fase | `<disciplina>-f<N>` | `system-design-f2` |
| Lição | slug **único no app inteiro**, com prefixo | `pensamento-...`, `algoritmos-...`, `sd-...`, `sp-...`, `arq-...` (arquitetura), `lid-...` (liderança), `jc-...` (jogo de cintura) |
| Nó de `cenario` | slug curto, único dentro da questão | `alerta`, `rollback`, `fim-bom` |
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

### Campos opcionais do palco isométrico

Todos opcionais: conteúdo antigo renderiza igual sem eles.

```ts
// Passo: métricas do topo do palco (senão o palco deriva do visual: peças, em foco, em trânsito…)
{ title: '…', body: '…', metrics: [{ label: 'Latência', value: '120 ms' }, { label: 'Fila', value: '3 msgs' }] }

{ type: 'flow', title: 'Caminho da requisição',            // título pequeno no canto do palco
  undirected: true,                                       // grafo sem direção: arestas sem ponta de seta
  nodes: [{ id: 'api', label: 'API', kind: 'service', x: 50, y: 50,
            sublabel: 'Node 20',                          // linha menor sob o rótulo
            color: 'blue' }],                             // IsoColor: orange | blue | yellow | purple | green | neutral
  edges: [{ from: 'a', to: 'b', label: '4', undirected: true }],  // por aresta; o rótulo (peso) continua legível
  packets: [{ edge: 'app>api', label: 'GET /x', kind: 'req' }],   // kind: req (laranja) | res (verde) | event (amarelo)
  groups: [{ label: 'VPC privada', nodes: ['api', 'db'], tone: 'violet' }],   // zona tracejada no piso
  tags: [{ node: 'db', text: 'réplica', icon: 'database', side: 'right', tone: 'green' }], // etiqueta presa ao nó
  panel: { title: 'handler.ts', lines: ['const u = await db.get(id)', 'return u'], highlight: [1], icon: 'code', x: 2, y: 3 } }
// side: left | right | top | bottom (o palco escolhe outro lado se o pedido colidir). panel.x/y em % do palco.
// Sem `kind`, o pacote deduz: color green → res, violet → event, senão req.

{ type: 'array', title: 'Vetor ordenado', cells: […] }   // title também existe em `tree`
```

Tons: `Tone = green | coral | violet | orange | ink`; `StatusTone = ok | warn | bad | info`.

Ícones disponíveis (`Discipline.icon`, `FlowNode.icon`; nomes do lucide.dev): `activity`, `alarm-clock`, `archive`,
`arrow-right-left`, `badge-check`, `bar-chart`, `bell`, `binary`, `bot`, `box`, `boxes`, `braces`, `brain`, `bug`,
`calculator`, `calendar`, `car`, `chart-line`, `circle-dollar-sign`, `clipboard-list`, `clock`, `cloud`, `code`,
`coffee`, `cog`, `cpu`, `credit-card`, `database`, `database-zap`, `drafting-compass`, `file-code`, `file-text`,
`filter`, `flame`, `footprints`, `gauge`, `git-branch`, `git-fork`, `globe`, `handshake`, `hard-drive`, `hash`,
`inbox`, `key-round`, `landmark`, `layers`, `layout-grid`, `lightbulb`, `list-checks`, `list-ordered`, `lock`,
`log-in`, `mail`, `map`, `megaphone`, `memory-stick`, `message-circle`, `message-square`, `monitor`, `network`,
`package`, `puzzle`, `radio`, `receipt`, `refresh-cw`, `repeat`, `rocket`, `route`, `router`, `scale`, `search`,
`send`, `server`, `shield`, `shield-check`, `shopping-cart`, `shuffle`, `sigma`, `signal`, `siren`, `smartphone`,
`sparkles`, `split`, `square-terminal`, `store`, `table`, `target`, `terminal`, `timer`, `trending-up`,
`triangle-alert`, `truck`, `user`, `users`, `utensils`, `wallet`, `waypoints`, `workflow`, `wrench`, `zap`. Nome
desconhecido = ícone genérico + aviso no validador (não edite `icons.ts` em paralelo; peça ao coordenador).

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

## Questões de produção: `aberta` e `cenario`

As questões acima medem **reconhecimento**. Para Staff/Principal, o aluno também precisa **produzir** (escrever um
argumento) e **decidir sob pressão**. Os dois tipos abaixo servem tanto em `challenge.questions` (valem 1 questão cada)
quanto em `step.check`. Na lição, esses dois tipos aparecem em largura total abaixo do palco (o card do passo mostra
só um aviso com link). O texto escrito, os critérios marcados e as decisões ficam salvos no progresso e reaparecem na
revisão do resultado do desafio. Exemplos completos: `abertaSample` e `cenarioSample` em `src/dev/samples.ts`
(veja em `#/dev/galeria`).

### `aberta`: resposta escrita com rubrica

```ts
{ type: 'aberta',
  context: ['Cenário em 1–3 parágrafos curtos (opcional).'],
  prompt: 'Escreva a mensagem que você mandaria ao tech lead.',
  code: 'opcional',
  placeholder: 'Ex.: Antes de trocar, eu queria entender…',
  minChars: 120,                       // padrão 80; "Responder" só habilita a partir daqui
  rubric: [                            // 3 a 6 critérios OBSERVÁVEIS
    { criterion: 'Pergunta qual métrica motiva a troca', hint: 'Ex.: cita o p95 de 400 ms.' },
    { criterion: 'Cita pelo menos um custo da migração' },
    { criterion: 'Propõe uma alternativa mais barata para testar antes' },
  ],
  modelAnswer: ['Parágrafo 1 da resposta de referência.', 'Parágrafo 2.'],
  passCriteria: 2,                     // opcional; padrão ceil(60% dos critérios) → 3 critérios = 2, 4 = 3, 5 = 3, 6 = 4
  explanation: 'O que uma boa resposta faz, e por quê.' }
```

Fluxo: o aluno escreve → clica em **Responder** (Ctrl+Enter) → o texto trava e aparecem **Sua resposta** ao lado da
**Resposta de referência** → ele marca na rubrica o que a resposta dele atendeu (a tela pede honestidade) → **Confirmar
autoavaliação**. Acerto = marcou ≥ `passCriteria`.

Dicas de escrita:
- **Critério observável** = dá para conferir lendo o texto: "cita um custo da migração", "propõe um experimento com
  prazo". Evite critérios vagos ("resposta bem argumentada", "demonstra maturidade").
- Um critério = uma ideia. Use `hint` para dizer o que conta (exemplos de respostas que atendem).
- A `modelAnswer` precisa atender **todos** os critérios, com linguagem que o aluno conseguiria escrever (não um
  artigo). 1–3 parágrafos.
- `minChars` proporcional à pergunta: 80–150 para uma mensagem curta, 250+ para um mini design doc.

### `cenario`: decisões encadeadas (simulação)

```ts
{ type: 'cenario',
  prompt: 'Sexta, 18h: o checkout começou a falhar',   // título/abertura
  start: 'alerta',
  passPoints: 6,                                       // > pior pontuação alcançável e ≤ melhor
  nodes: {
    alerta: {
      speaker: 'Alerta do monitoramento',              // opcional: quem fala
      text: ['12% dos pagamentos falhando.'],
      visual: { type: 'metrics', tiles: [{ label: 'Erros', value: 12, unit: '%', tone: 'bad' }, { label: 'p95', value: 2400, unit: 'ms', tone: 'bad' }] },
      choices: [                                       // 2 a 4 opções; NÃO escreva os pontos no label
        { label: 'Abrir o canal de incidente e coordenar', next: 'deploy', points: 3, feedback: 'Coordenação primeiro: …' },
        { label: 'Reiniciar tudo na hora', next: 'fim-ruim', points: 0, feedback: 'Reiniciar às cegas apaga pistas: …' },
      ] },
    deploy: { text: ['Teve deploy às 17h52.'], choices: [ /* … */ ] },   // sem visual = repete o anterior
    'fim-bom': { text: ['…'], ending: { title: 'Incidente bem conduzido', text: '…', tone: 'ok' } },
    'fim-ruim': { text: ['…'], ending: { title: 'Queda total', text: '…', tone: 'bad' } },
  },
  explanation: 'A ordem certa: coordenar, mitigar, comunicar, aprender.' }
```

Fluxo: mostra o nó (fala + visual), o aluno escolhe e confirma (**sem voltar atrás**), lê o feedback com os pontos
daquela decisão e clica em **Continuar**. A trilha das decisões fica visível. No desfecho aparecem o título, os pontos
obtidos / máximo possível e o resultado. Acerto = pontos ≥ `passPoints`.

Dicas de escrita:
- **4 a 7 decisões** no caminho mais longo e **pelo menos 2 desfechos** (`ok` e `bad`; `warn` para "resolveu, mas…").
- Pontos de 0 a 3 por decisão: 3 = o que um(a) Staff faria; 1–2 = funciona, com custo; 0 = piora a situação.
- **Feedback que ensina**: diga a consequência concreta e o princípio por trás ("rollback é rápido e reversível;
  a causa raiz pode esperar"), não só "errado".
- Opções plausíveis e do mesmo tamanho; a pior opção deve ser tentadora (é o que alguém faria com pressa).
- Caminhos podem convergir (duas opções com o mesmo `next`), mas cada nó precisa fazer sentido vindo de qualquer
  caminho que chega nele. Visuais (`metrics`, `logs`) evoluindo entre nós contam a história.
- Escolha `passPoints` entre ~60% e ~75% da melhor pontuação.

## Trilhas, níveis e cores

`Discipline.level` agrupa as trilhas no mapa: `'base'` (padrão quando omitido), `'senior'` (reservado), `'staff'`
(Staff e Principal) e `'transversal'` (para todos os níveis). Cores de trilha (`Discipline.color`): `green`, `coral`,
`violet`, `orange`, `blue`, `rose`, `teal`.

| Trilha | id | Nível | Prefixo de lição |
|---|---|---|---|
| Pensamento de Programação | `pensamento` | base | `pensamento-` |
| Algoritmos e Estruturas de Dados | `algoritmos` | base | `algoritmos-` |
| System Design | `system-design` | base | `sd-` |
| Solução de Problemas | `solucao-problemas` | base | `sp-` |
| Arquitetura e Decisão | `arquitetura` | staff | `arq-` |
| Liderança Técnica | `lideranca` | staff | `lid-` |
| Criatividade e Jogo de Cintura | `jogo-de-cintura` | transversal | `jc-` |

Nas trilhas de Staff/Principal e na transversal, prefira `aberta` e `cenario` nos desafios (ex.: 3–4 questões de
produção num desafio de 8–10), complementadas por questões fechadas de conceito.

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
`chart` com `values` alinhados às `categories`; ícones existentes em `src/ui/icons.ts` (aviso); `level` válido.
`aberta`: 3–6 critérios não vazios e sem repetição, `modelAnswer` presente, `passCriteria` em 1..nº de critérios.
`cenario`: `start` e todo `next` existem; cada nó tem `choices` **ou** `ending` (nunca os dois, nunca nenhum); sem
ciclos; pontos inteiros 0..3; feedback em toda opção; `passPoints` ≤ melhor pontuação alcançável e > pior; visuais
dos nós conferidos como os do palco. Avisos: nós inalcançáveis, < 2 desfechos, caminho mais longo fora de 4–7 decisões.
