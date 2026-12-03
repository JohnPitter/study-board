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
// lang: pseudo | js | ts | python | sql | text (só para `code` em texto puro). Até ~18 linhas e ~45 colunas (com memória ao lado).
// Código de programação: `code`, `highlight`, `vars`, `output` e `note` por linguagem (ver "Código em 4 linguagens").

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
`mcq` e `multi` aceitam `code?` opcional (exibido acima das opções). O `code` das questões pode ser texto puro (a
linguagem é deduzida pelo conteúdo: pseudocódigo, JS, SQL…) ou **por linguagem** (`{ javascript, python, java, csharp }`,
ver "Código em 4 linguagens"); o cabeçalho do bloco mostra a linguagem. Em `numeric`, "1.200" é lido como mil e duzentos (milhar pt-BR) e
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

## Código em 4 linguagens

O aluno escolhe **JavaScript, Python, Java ou C#** (no primeiro acesso e no seletor do topo). Todo código de
programação e todo texto que cita código precisam existir nas 4. O **pseudocódigo** (`lang: 'pseudo'`), SQL e texto
neutro não se traduzem. Enquanto falta tradução, o app mostra a versão em JavaScript com o selo "exemplo em
JavaScript", e o `npm run validate` conta o que falta por trilha/fase.

### O contrato

- **`PerLang<T>`** (em `src/content/types.ts`): o valor puro (vale para todas) **ou** `{ javascript, python, java, csharp }`.
  `javascript` é **obrigatória** no objeto (é o fallback). Valor puro em campo de código = JavaScript legado.
- Campos por linguagem:
  - visual `code`: `code`, `highlight`, `vars`, `output`, `note`;
  - questões: `code` de `mcq`/`multi`/`output`/`bugline`, `answer`/`accept` de `output`, `answer` (linha) de `bugline`;
  - missões: `functionName`, `signature`, `starter`, `reference`, `local.main`, `aiAnswer.lines` e `errors[].line`.
- **Marcador inline** em qualquer texto (prosa, callout, opção, explicação, enunciado de missão):
  `{{js=`console.log` | py=`print` | java=`System.out.println` | cs=`Console.WriteLine`}}`.
  Chaves: `js`/`py`/`java`/`cs` (ou os nomes longos). Separe as partes com ` | ` (espaço, barra, espaço).
  `js` é obrigatória e o corpo não pode conter `}}`. **Não use** em títulos e resumos de trilha/fase/lição (vão para o
  manifesto). O texto fora do marcador vale para todas.
- Quando a diferença é uma frase inteira, ponha a frase inteira no marcador, para cada versão soar natural.
- Na mesma questão, as versões precisam ensinar **a mesma coisa**: mesma pegadinha, mesmo número de linhas quando o
  `highlight`/`bugline` aponta linhas (senão use `highlight`/`answer` por linguagem).
- Exemplo completo: `pensamento-f1` (passos 3–7 da lição de pseudocódigo e o desafio) e as amostras divergentes em `src/dev/samples.ts`.

### Escreva idiomático, não "JS com outra sintaxe"

| | Python | Java | C# |
| --- | --- | --- | --- |
| nomes | `snake_case` (`total_centavos`) | `camelCase` | `camelCase`; métodos `PascalCase` |
| saída | `print(f"{x}")` | `System.out.println(x)` | `Console.WriteLine($"{x}")` |
| listas / mapas | `list`, `dict` | `List<T>`, `Map<K,V>` (`java.util`) | `List<T>`, `Dictionary<K,V>` |
| nulo | `None` | `null` | `null` (`int?`) |
| booleano impresso | `True`/`False` | `true`/`false` | `True`/`False` |

Diferenças que mudam a resposta (confira à mão e no `verify-langs`):

- **Divisão inteira**: `7 / 2` é `3.5` em JS/Python, mas `3` em Java/C# com `int`. Use `double` quando o ensino for a média.
- **Formato de número**: `print(3.0)` → `3.0`; `console.log(3.0)` → `3`. C# usa a cultura da máquina: o app considera a
  invariante (`3.5`, nunca `3,5`).
- **Igualdade de texto**: em Java, `a.equals(b)` (`==` compara referência). Em C#, `==` compara o conteúdo.
- **Arredondamento**: `round()` do Python arredonda metade para o par (`round(2.5)` = 2). Prefira conta inteira (centavos).
- **Índices e tamanho**: `len(x)` / `x.size()` / `x.Count` / `x.Length` (array e string em C#).
- Respostas de `output` comparam sem diferenciar maiúsculas no app, mas o `verify-langs` compara **exato**: escreva
  `answer` como a linguagem imprime.

### Trechos de Java e C#

O app mostra só o essencial. Não escreva `class Main`/`static void Main` em trechos curtos.

- **Java**: comandos soltos viram o corpo do `main`; métodos, `record`s, classes e campos `static` de uma linha
  **na coluna 0** viram membros (método sem `static` ganha `static`); `import` sobe para o topo (`java.util.*` já vem).
  Linha indentada é sempre corpo, nunca membro.
- **C#**: comandos soltos e funções locais viram o corpo de um método; tipos (`class`/`record`/`struct`/`enum`)
  **na coluna 0** viram tipos aninhados; `using` sobe.
- Programa completo (com `main`/`Main`) roda como está.

### `npm run verify-langs` (fora do CI)

Roda o código de verdade com as ferramentas da máquina: Node, Python 3.11+, JDK 17+ e .NET SDK 9+.

- Questões `output` e visuais `code` traduzidos: compara a saída com o `answer`/`output` de cada linguagem.
- Visual `code` **sem `output`** naquela linguagem é **fragmento** ilustrativo (cita `db`, `cliente`, `flags`... que não
  existem): não roda nem reprova. Não escreva stubs no código mostrado ao aluno só para ele rodar. `--fragments-syntax`
  faz uma checagem de sintaxe dos fragmentos JS/Python (só aviso).
- Visual que mostra um **erro de propósito** (ex.: estouro de pilha): passa se o processo cai e cada linha do `output`
  (uma mensagem de erro) aparece no stderr.
- `bugline`: confere que a linha existe e não está em branco.
- `--missions`: roda as referências pelo modo local e pelo harness do Pyodide.
- Filtros: `--phase pensamento-f1`, `--track algoritmos`, `--lang java`, `--seeds 3`.
- Cada item tem tempo limite (`--item-timeout`, padrão 20 s), e a execução inteira para em 9 min.
- **Rode na fase que você traduziu antes do commit.**

### Validador e modo estrito

- `npm run validate` **avisa** cada item pendente e imprime a contagem por trilha/fase:
  - `code`: código JS sem as 4 versões;
  - `text`: prosa que cita JavaScript, como `console.log`, `===`, `undefined`, "JavaScript" ou código JS em `` `…` ``;
  - `pseudo`: só informativo.
- `npm run validate -- --langs-list` lista cada item, com o local.
- Erros sempre: objeto sem `javascript`, marcador malformado ou sem `js=`, marcador em título/resumo, `highlight`/`vars`
  por linguagem com `code` em texto puro, missão com esqueleto/`local.main` faltando uma linguagem que `functionName` tem,
  `local.main` sem `@@FUNCAO@@`.
- **Modo estrito ligado** (`STRICT_LANGS_DEFAULT = true` em `src/content/langs-config.ts`): o CI falha com conteúdo
  novo só em JS. `--no-strict-langs` desliga numa execução local.
- Menção a JS **intencional** (ex.: uma lição que compara linguagens): adicione a `LANG_ALLOW` em
  `src/content/langs-config.ts`, com `where` (o começo do local impresso) e `reason`.

### Missões de código nas 4 linguagens

- JavaScript roda num Worker. Python roda no Pyodide, baixado sob demanda; se o download falhar, o app oferece o modo
  local.
- Java e C# usam o **modo local** (`result.local`, obrigatório para eles):
  1. o app gera, pela semente, um arquivo de entrada: linha 1 = nº de casos, depois as linhas de `encodeCase` de cada caso;
  2. o aluno roda o programa (`java Main.java entrada.txt > saida.txt`) e cola ou envia a saída;
  3. o app compara cada linha com `encodeResult(solve(…))`, ignorando espaços nas pontas, BOM e CRLF.
- `local.main` é o programa completo de cada linguagem: lê o arquivo (pelo caminho no argumento, ou stdin), chama a
  função e imprime uma linha por caso. A linha `@@FUNCAO@@` marca onde entra o código do aluno.
- `local.input`/`local.output` explicam o formato ao aluno. Mantenha o formato simples: números e palavras separados
  por espaço, `-` para vazio/nulo.
- Se a missão cobra desempenho (`slowReference`), defina `local.complexity`: no modo local o tempo não é medido, e
  essa `mcq` sobre a complexidade substitui a armadilha.
- Esqueleto (`starter`), assinatura, `reference` e o código da IA (`aiAnswer.lines`) nas 4 linguagens. O enunciado usa
  marcadores para nomes, tipos e `None`/`null`.
- Modelos usam `{chave}`: não escreva `{identificador}` solto no código. Em `String.raw`, evite `${`.
- `npm run verify-langs -- --missions` prova as 4 referências.
- `--emit-local <missão> <SEMENTE> <pasta>` gera o mesmo arquivo de entrada do navegador, para testar à mão.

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

## Missão com IA (`AiMission`)

Cada trilha tem uma missão: um problema maior que o aluno resolve **com** a IA, montado para que copiar e colar
não baste. Há duas referências completas:

- `src/content/pensamento/missao.ts`, com código;
- `src/content/system-design/missao.ts`, sem código.

O contrato, com JSDoc, está em `src/content/types.ts` (`AiMission` e os tipos `Mission*`), e o motor puro fica em
`src/lib/missions.ts`.

### Onde escrever

1. Crie `src/content/<trilha>/missao.ts` exportando `export const mission: AiMission = { … }`.
2. Em `src/content/<trilha>/index.ts`, importe com `import { mission } from './missao';` e inclua `mission,` na
   `Discipline`.
3. Rode `npm run check`. Ele regenera o manifesto, e só os metadados da missão vão para o chunk principal.
4. Rode `npm run validate`.

O conteúdo da missão fica no chunk da trilha, porque `vite.config.ts` já reconhece `missao.ts`.

A missão abre quando o aluno passa no desafio da **primeira fase pronta** da trilha, ou no modo livre. Ela aparece
no mapa, na página da trilha e em `#/desafios`, na rota `#/m/<trilha>`.

### As etapas e o que cada campo alimenta

| Etapa | Campo | Conta na nota como |
|---|---|---|
| Regras e parâmetros | `params.generate(rng)` + `params.shown` | não conta |
| 1. Planejar (antes da IA) | `plan.questions(p)`, com 3–6 objetivas | `plan` |
| 2. Prompt como entrega | `prompt.checks` (conferência automática) + `prompt.rubric` (autoavaliação, 3–6 critérios) | dentro de `plan` |
| 3. Resultado verificado | `result`: em `code`, testes ocultos no Web Worker; em `design`, numéricas e estruturais | `result` (precisa passar) |
| 4. Revisar a IA | `aiAnswer.lines` + `aiAnswer.errors` (linha, tipo, `why`, `fix(p)` em mcq) | `review` |
| 5. Curva | `twists` (2–4; o app sorteia 1 pela semente), com objetivas e exatamente 1 `aberta` | `curve` |
| 6. Teach-back | `teachBack` (`aberta`, rubrica + autoavaliação) | `teach` |

Os pesos padrão são `{ plan: 15, result: 35, review: 25, curve: 15, teach: 10 }`, e `weights` é opcional. A
aprovação exige as duas coisas:

- nota ponderada de pelo menos `passPercent` (padrão 70);
- etapa de resultado aprovada.

Quem reprova refaz a missão com uma semente nova.

### Regras de escrita

- **Tudo que depende da semente vem de `p`.** Nos textos, `{chave}` mostra o valor cru e `{chave|n}` mostra o
  número em pt-BR. Funções recebem `p`.
- **Use só chaves públicas no texto que o aluno copia.** `brief`, `deliverable` e `shown[].format` só podem usar as
  chaves de `shown` e as citadas nos seus `format`. Chaves internas, como gabaritos e valores da IA, ficam fora.
- **Opções embaralhadas:** na missão, as opções de `mcq` e `multi` aparecem numa ordem embaralhada pela semente
  (a resposta continua no índice original). Pode deixar a certa no índice 0, mas nenhuma opção nem explicação pode
  depender da posição ("a primeira", "a última", "todas as anteriores").
- **`prompt.checks[].anyOf`:** lista os trechos que contam como "citou". A comparação ignora acentos, separador de
  milhar e diferenças de espaço. O app também cobra tamanho mínimo e recusa prompt que copia o enunciado.
- **`aiAnswer`:**
  - tem 4–30 linhas;
  - tem 2–6 erros, em linhas distintas que existem;
  - os erros são de tipos variados: `estimativa`, `consistencia`, `alucinacao`, `tradeoff`, `borda`,
    `complexidade`, `logica`;
  - a resposta precisa **parecer plausível** e errar de um jeito que os testes ou as questões de resultado peguem.
- **Missão `code`:**
  - `tests(p, rng)` gera 8–60 casos JSON com `tags`, e todas as tags declaradas aparecem;
  - `solve(p, args)` é o oráculo TS, e o resultado esperado nunca vai para o Worker;
  - `reference` é a solução em JS (template);
  - `aiAnswer.lines`, com `lang: 'js'`, precisa compilar e falhar em pelo menos 1 caso;
  - aplicando a correção de cada erro plantado, o código da IA deve passar: linha errada sem erro plantado
    desconta ponto de quem a marca;
  - `slowReference` (opcional) é uma solução correta, mas lenta (ex.: O(n²)); declare-a quando a missão cobra
    desempenho, para o validador provar que o caso grande pega a complexidade;
  - o aluno só vê "passou X de N" e o tipo do caso que falhou.
- **Missão `design`:**
  - `questions(p)` tem 3–10 objetivas; use `numeric` com `tolerancePercent` nas estimativas;
  - `aiAttempt(p)` é o que a IA plantada responderia, e ela precisa errar pelo menos uma.

### Exemplo completo (sem código)

```ts
import type { AiMission, MissionParams } from '../types';

const n = (p: MissionParams, k: string) => p[k] as number;

export const mission: AiMission = {
  id: 'exemplo-missao', // sempre '<trilha>-missao'
  title: 'Missão com IA: fila da padaria',
  summary: 'Dimensione com a IA o atendimento de uma padaria e ache os erros de conta dela.',
  minutes: 30,
  params: {
    generate: (rng) => {
      const clientes = rng.pick([120, 180, 240]); // por hora, no pico
      const minutos = rng.pick([2, 3, 4]); // por atendimento
      const caixas = Math.ceil((clientes * minutos) / 60) + 1;
      return { clientes, minutos, caixas, aiCaixas: Math.ceil(clientes / minutos) };
    },
    shown: [
      { key: 'clientes', label: 'Clientes por hora no pico', format: '{clientes|n}' },
      { key: 'minutos', label: 'Tempo por atendimento', format: '{minutos} min' },
    ],
  },
  brief: ['No pico chegam {clientes|n} clientes por hora, e cada atendimento leva {minutos} min. Deixe 1 caixa de reserva.'],
  deliverable: 'Quantos caixas abrir no pico, com a conta.',
  plan: {
    intro: 'Antes de abrir a IA, decida como fazer a conta.',
    questions: () => [
      { type: 'mcq', prompt: 'Minutos de trabalho por hora no pico =', options: ['clientes × minutos', 'clientes ÷ minutos'], answer: 0, explanation: '…' },
      { type: 'mcq', prompt: 'Um caixa trabalha quantos minutos por hora?', options: ['60', '100'], answer: 0, explanation: '…' },
      { type: 'mcq', prompt: 'O número de caixas arredonda para…', options: ['cima', 'baixo'], answer: 0, explanation: '…' },
    ],
  },
  prompt: {
    intro: 'Escreva o pedido para a IA com os números da sua semente.',
    checks: [
      { label: 'Cita os clientes ({clientes|n})', anyOf: ['{clientes}'] },
      { label: 'Pede para mostrar a conta', anyOf: ['conta', 'mostre'] },
    ],
    rubric: [{ criterion: 'Traz os números' }, { criterion: 'Define o critério de aceite' }, { criterion: 'Pede para ver as contas' }],
  },
  result: {
    kind: 'design',
    intro: 'Entregue o número de caixas e as escolhas.',
    questions: (p) => [
      { type: 'numeric', prompt: 'Caixas no pico (com reserva)?', answer: n(p, 'caixas'), explanation: '…' },
      { type: 'mcq', prompt: 'A reserva serve para…', options: ['cobrir a falha ou a pausa de um caixa', 'enfeitar a loja'], answer: 0, explanation: '…' },
      { type: 'mcq', prompt: 'Dimensiona-se pelo…', options: ['pico', 'movimento médio'], answer: 0, explanation: '…' },
    ],
    aiAttempt: (p) => [{ type: 'numeric', text: String(n(p, 'aiCaixas')) }, { type: 'mcq', choice: 0 }, { type: 'mcq', choice: 0 }],
  },
  aiAnswer: {
    intro: 'Claro! Segue o cálculo:',
    lang: 'text',
    lines: [
      'São {clientes|n} clientes por hora.',
      'Caixas = {clientes|n} ÷ {minutos} = {aiCaixas} caixas.',
      'Não precisa de reserva: caixa nunca para.',
      'Pronto, é só abrir os caixas.',
    ],
    errors: [
      {
        line: 2, kind: 'estimativa', why: 'Dividiu em vez de multiplicar e esqueceu os 60 min da hora.',
        fix: (p) => ({ type: 'mcq', prompt: 'Qual é a conta certa?', options: [`${n(p, 'caixas')} caixas`, `${n(p, 'aiCaixas')} caixas`], answer: 0, explanation: '…' }),
      },
      {
        line: 3, kind: 'tradeoff', why: 'Sem reserva, uma pausa derruba o atendimento.',
        fix: () => ({ type: 'mcq', prompt: 'E a reserva?', options: ['Manter 1 caixa de reserva', 'Tirar a reserva'], answer: 0, explanation: '…' }),
      },
    ],
  },
  twists: [
    {
      id: 'promocao', title: 'Promoção', text: 'Com a promoção, os clientes por hora dobram.',
      questions: (p) => [
        { type: 'numeric', prompt: 'Quantos caixas agora?', answer: Math.ceil((n(p, 'clientes') * 2 * n(p, 'minutos')) / 60) + 1, explanation: '…' },
        { type: 'aberta', prompt: 'O que muda no atendimento?', minChars: 60, rubric: [{ criterion: 'Cita o número novo' }, { criterion: 'Diz o que muda na operação' }, { criterion: 'Cita um custo ou risco' }], modelAnswer: ['…'], explanation: '…' },
      ],
    },
    {
      id: 'pix', title: 'Pix', text: 'Com Pix, cada atendimento leva 1 min a menos.',
      questions: (p) => [
        { type: 'numeric', prompt: 'Quantos caixas agora?', answer: Math.ceil((n(p, 'clientes') * (n(p, 'minutos') - 1)) / 60) + 1, explanation: '…' },
        { type: 'aberta', prompt: 'Vale a pena incentivar o Pix?', minChars: 60, rubric: [{ criterion: 'Cita o número novo' }, { criterion: 'Diz o que muda na operação' }, { criterion: 'Cita um custo ou risco' }], modelAnswer: ['…'], explanation: '…' },
      ],
    },
  ],
  teachBack: {
    type: 'aberta',
    prompt: 'Explique a conta para o dono da padaria, com suas palavras.',
    minChars: 200,
    rubric: [{ criterion: 'Mostra a conta' }, { criterion: 'Explica por que ter reserva' }, { criterion: 'Diz uma premissa que mudaria o número' }],
    modelAnswer: ['…'],
    explanation: '…',
  },
};
```

Numa missão **com código**, `result` passa a ser `{ kind: 'code', functionName, signature, starter, tags,
tests(p, rng), validArgs(p, args), solve(p, args), reference }`, e `aiAnswer` usa `lang: 'js'`. O modelo é
`src/content/pensamento/missao.ts`.

### O que o validador confere nas missões

O validador roda cada missão com **24 sementes determinísticas**.

Em toda missão:

- os parâmetros são determinísticos, e toda chave `{…}` existe;
- o plano tem 3–6 objetivas;
- as rubricas têm 3–6 critérios;
- o `fix` de cada erro é uma `mcq` válida;
- cada curva tem exatamente 1 `aberta` e pelo menos 1 objetiva;
- o contexto copiável não vaza a referência nem as linhas da IA;
- `aiAnswer` tem 4–30 linhas e 2–6 erros, em linhas distintas que existem;
- há 2–4 curvas, com ids únicos;
- dá aviso se a semente gerar menos de 4 conjuntos de parâmetros distintos.

Em missões `code`:

- os geradores são determinísticos;
- há 8–60 casos JSON válidos para `validArgs`, e todas as tags são cobertas;
- a **referência passa em 100% dos casos**, rodada no mesmo harness do Worker, com timeout;
- **a IA plantada compila e falha**: primeiro nos casos pequenos (JSON até 50.000 caracteres); só se ela passar
  neles a suíte completa roda, com o tempo cheio;
- com `slowReference`, em 2 sementes: ela acerta os casos pequenos e estoura o tempo na suíte completa.
- cada missão de código é percorrida numa worker thread própria (o resto, na principal): mantenha o caso de
  desempenho no tamanho que a referência resolve em poucas centenas de ms, senão o `npm run validate` passa de ~30 s.

Em missões `design`:

- há 3–10 objetivas;
- `aiAttempt` tem o tamanho certo e erra pelo menos uma.
