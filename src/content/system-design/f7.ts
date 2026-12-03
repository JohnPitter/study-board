import type { FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Balanceador com versão antiga (v1) e nova (v2) lado a lado. */
const deployFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'users', label: 'Usuários', kind: 'user', x: 10, y: 50 },
    { id: 'lb', label: 'Balanceador', kind: 'service', icon: 'split', x: 40, y: 50 },
    { id: 'v1', label: 'Versão 1', kind: 'server', x: 86, y: 24 },
    { id: 'v2', label: 'Versão 2', kind: 'server', x: 86, y: 76 },
  ],
  edges: [
    { from: 'users', to: 'lb' },
    { from: 'lb', to: 'v1' },
    { from: 'lb', to: 'v2' },
  ],
  ...over,
});

/** Tabela de migração em fases (expandir e contrair). */
const migracao = (hl: number[], caption: string) => ({
  type: 'table' as const,
  columns: ['Fase', 'Banco', 'Código em produção'],
  rows: [
    ['1. Expandir', 'cria coluna nome_completo (aceita nulo)', 'v1 ainda usa nome'],
    ['2. Escrever nos dois', 'sem mudança', 'v2 grava nome e nome_completo'],
    ['3. Preencher', 'backfill em lotes das linhas antigas', 'v2 ainda lê nome'],
    ['4. Migrar leitura', 'sem mudança', 'v1 já saiu; lê-se nome_completo'],
    ['5. Contrair', 'remove a coluna nome', 'v3 só conhece nome_completo'],
  ],
  highlightRows: hl,
  caption,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'system-design-f7',
  title: 'Segurança e entrega',
  summary:
    'Quem é você (autenticação), o que pode fazer (autorização), como proteger dados e segredos, como testar com confiança e como entregar mudanças sem derrubar o sistema.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sd-autenticacao',
      title: 'Autenticação',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Como provar quem é o usuário: senhas guardadas com hash e sal, sessão ou token, segundo fator e login social.',
      objectives: [
        'Explicar por que senhas são guardadas com hash lento e sal, nunca em texto puro',
        'Comparar sessão no servidor com token (JWT) e seus trade-offs',
        'Dizer o que um JWT garante (assinatura) e o que não garante (sigilo)',
        'Descrever o papel do MFA e o fluxo do OAuth em alto nível',
      ],
      steps: [
        {
          title: 'O vazamento da tabela de usuários',
          kind: 'problema',
          body: [
            'Numa madrugada, alguém copia a tabela `usuarios` do seu banco e a publica na internet. Na coluna `senha` estão as senhas **exatamente como as pessoas digitaram**. Como muita gente reutiliza a mesma senha, o estrago passa do seu sistema: contas de e-mail e banco de seus usuários ficam expostas.',
            '**Autenticação** é provar "quem é você". Ela precisa funcionar mesmo no pior dia: o dia em que o banco vazou.',
          ],
          visual: {
            type: 'table',
            columns: ['email', 'senha (texto puro)'],
            rows: [
              ['ana@exemplo.com', 'padaria123'],
              ['joao@exemplo.com', 'padaria123'],
              ['maria@exemplo.com', 'Mar1a#2026'],
            ],
            highlightCols: [1],
            caption: 'Quem lê o banco lê todas as senhas. É o pior cenário possível.',
          },
        },
        {
          title: 'Hash: caminho sem volta',
          kind: 'conceito',
          body: [
            'Em vez da senha, guarde seu **hash**: o resultado de uma função matemática de mão única. Dada a senha, é fácil calcular o hash; dado o hash, não existe jeito de "desfazer". No login, você calcula o hash do que a pessoa digitou e compara com o guardado.',
            'Hash **não** é criptografia: não há chave nem "descriptografar". Mesmo assim, um hash rápido como SHA-256 tem um problema: o atacante testa bilhões de palpites por segundo e compara.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: {
              javascript: `// cadastro: guarda só o hash\nhash = sha256("padaria123")\n// login: calcula de novo e compara\nok = sha256(digitada) === hash\n\n// o mesmo texto sempre dá o mesmo hash\n// "padaria123" -> 7d4e...a91c`,
              python: '# cadastro: guarda só o hash\nhash_guardado = sha256("padaria123")\n# login: calcula de novo e compara\nok = sha256(digitada) == hash_guardado\n\n# o mesmo texto sempre dá o mesmo hash\n# "padaria123" -> 7d4e...a91c',
              java: '// cadastro: guarda só o hash\nString hash = sha256("padaria123");\n// login: calcula de novo e compara\nboolean ok = sha256(digitada).equals(hash);\n\n// o mesmo texto sempre dá o mesmo hash\n// "padaria123" -> 7d4e...a91c',
              csharp: '// cadastro: guarda só o hash\nstring hash = Sha256("padaria123");\n// login: calcula de novo e compara\nbool ok = Sha256(digitada) == hash;\n\n// o mesmo texto sempre dá o mesmo hash\n// "padaria123" -> 7d4e...a91c',
            },
            highlight: [2, 4],
            note: 'Mesma entrada, mesma saída: dois usuários com a mesma senha teriam o mesmo hash.',
          },
        },
        {
          title: 'Sal e hash lento',
          kind: 'conceito',
          body: [
            'O **sal** é um valor aleatório e único por usuário, misturado à senha antes do hash. Ana e João usam a mesma senha, mas têm sais diferentes, então os hashes saem diferentes e as tabelas pré-calculadas do atacante perdem a utilidade.',
            'Além do sal, use uma função **deliberadamente lenta** feita para senhas: **bcrypt**, **scrypt** ou **Argon2**. Se cada tentativa custa ~100 ms em vez de 1 microssegundo, o ataque de força bruta fica milhares de vezes mais caro.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Senha = sal único por usuário + função lenta para senhas (bcrypt, scrypt ou Argon2). O sal não é segredo; ele vive junto do hash.',
          },
          visual: {
            type: 'table',
            columns: ['usuário', 'senha', 'sal', 'hash guardado'],
            rows: [
              ['ana', 'padaria123', 'f3a9…', 'c81e…02d4'],
              ['joao', 'padaria123', '5b70…', '9a3f…77e1'],
            ],
            highlightCols: [2, 3],
            caption: 'Valores ilustrativos: mesma senha, sais diferentes, hashes diferentes.',
          },
        },
        {
          title: 'Sessão ou token?',
          kind: 'conceito',
          body: [
            'Depois do login, como o servidor reconhece a pessoa nas próximas requisições? Na **sessão**, o servidor guarda o estado (num Redis, por exemplo) e entrega ao navegador só um identificador opaco num cookie. Para encerrar um login, basta apagar a sessão.',
            'No **token autoassinado** (como o JWT), a própria credencial carrega os dados e uma assinatura. O servidor não precisa consultar nada para validar, o que ajuda a escalar, mas **revogar** antes de expirar é difícil.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Sessão no servidor',
              points: ['Cookie com id opaco', 'Revogação imediata (apaga a sessão)', 'Exige um armazenamento compartilhado'],
              tone: 'violet',
            },
            right: {
              title: 'Token (JWT)',
              points: ['Dados + assinatura no próprio token', 'Valida sem consultar banco', 'Revogar é difícil: use expiração curta'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'Dentro de um JWT',
          kind: 'exemplo',
          body: [
            'Um JWT tem três partes separadas por ponto: **cabeçalho** (algoritmo), **payload** (as informações, como `sub` e `exp`) e **assinatura**. As duas primeiras são só JSON em base64: **qualquer pessoa consegue ler**.',
            'A assinatura, feita com uma chave que só o servidor tem, garante **integridade**: se alguém mudar o `role` para `admin`, a assinatura deixa de bater e o token é rejeitado. Por isso nunca ponha segredos no payload.',
          ],
          callout: {
            label: 'REPARE',
            text: 'JWT é assinado, não criptografado (por padrão). Assinatura impede adulteração, não impede leitura.',
          },
          visual: {
            type: 'code',
            lang: 'text',
            code: `cabeçalho  {"alg":"HS256"}\npayload    {"sub":"42","role":"user",\n            "exp":1790000000}\nassinatura HMAC(chave_secreta,\n            cabeçalho + "." + payload)\n\ntoken = base64(cab).base64(payload)\n        .base64(assinatura)`,
            highlight: [2, 4],
            note: 'Payload legível por qualquer um; assinatura só reproduzível por quem tem a chave.',
          },
          check: {
            type: 'mcq',
            prompt: 'Um desenvolvedor sugere guardar o CPF do usuário dentro do payload do JWT "porque o token é seguro". O que está errado?',
            options: [
              'O payload é só base64: qualquer pessoa que tenha o token lê o CPF',
              'JWT não aceita campos de texto',
              'A assinatura apaga os dados após a primeira leitura',
              'O servidor não consegue validar tokens com CPF',
            ],
            answer: 0,
            explanation:
              'A assinatura protege contra alteração, não contra leitura. O payload é apenas base64 de um JSON, então quem interceptar ou copiar o token vê o CPF. Dados sensíveis ficam no servidor.',
          },
        },
        {
          title: 'MFA: um segredo só não basta',
          kind: 'conceito',
          body: [
            'Senhas vazam, são adivinhadas e sofrem phishing. O **MFA** (autenticação multifator) soma um segundo fator de **outra categoria**: algo que você **sabe** (senha), algo que você **tem** (celular, chave física) ou algo que você **é** (biometria).',
            'Com um código de 6 dígitos gerado no aplicativo (TOTP) ou uma chave de segurança, quem roubou só a senha continua barrado. Códigos por SMS ajudam, mas são o fator mais fraco, por causa da troca fraudulenta de chip.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'user', label: 'Usuário', kind: 'user', x: 10, y: 50 },
              { id: 'app', label: 'Servidor de login', kind: 'server', x: 46, y: 50 },
              { id: 'otp', label: 'App autenticador', kind: 'client', icon: 'smartphone', x: 84, y: 24 },
              { id: 'ok', label: 'Sessão criada', kind: 'service', icon: 'badge-check', x: 84, y: 78 },
            ],
            edges: [
              { from: 'user', to: 'app', label: '1. senha' },
              { from: 'otp', to: 'app', label: '2. código' },
              { from: 'app', to: 'ok', label: '3. libera' },
            ],
            activeNodes: ['user', 'app', 'otp', 'ok'],
            packets: [
              { edge: 'user>app', label: 'senha', color: 'coral' },
              { edge: 'otp>app', label: '482 913', color: 'violet' },
            ],
            badges: [{ node: 'app', text: '2 fatores', tone: 'ok' }],
          },
        },
        {
          title: 'OAuth: "entrar com..."',
          kind: 'exemplo',
          body: [
            'Num site de receitas você clica em "Entrar com Google". O site **nunca vê sua senha**: ele redireciona você ao provedor, você faz o login lá e autoriza o acesso. O provedor devolve um **código** de uso único, que o servidor do site troca por um **token de acesso** com escopo limitado.',
            'OAuth 2.0 trata de **autorizar** o acesso a recursos; o OpenID Connect, construído em cima, acrescenta a identidade do usuário. Em alto nível: redireciona, autoriza, troca código por token.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'user', label: 'Usuário', kind: 'user', x: 10, y: 28 },
              { id: 'site', label: 'Site de receitas', kind: 'server', x: 52, y: 28 },
              { id: 'idp', label: 'Provedor (Google)', kind: 'service', icon: 'key-round', x: 52, y: 76 },
            ],
            edges: [
              { from: 'user', to: 'site', label: '1. Entrar com Google' },
              { from: 'site', to: 'idp', label: '2. redireciona' },
              { from: 'idp', to: 'site', label: '3. código' },
            ],
            activeNodes: ['site', 'idp'],
            activeEdges: ['site>idp', 'idp>site'],
            packets: [{ edge: 'idp>site', label: 'código', color: 'green' }],
            badges: [{ node: 'site', text: 'não vê a senha', tone: 'ok' }],
          },
        },
        {
          title: 'Sua vez: guardando senhas',
          kind: 'pratica',
          body: [
            'Você vai projetar o cadastro de um serviço novo. Escolha as práticas que fazem sentido para guardar as senhas.',
          ],
          visual: {
            type: 'table',
            columns: ['Prática', 'Veredito'],
            rows: [
              ['Texto puro', 'nunca'],
              ['SHA-256 sem sal', 'fraco: rápido e previsível'],
              ['bcrypt/Argon2 com sal único', 'recomendado'],
              ['Criptografar com uma chave do servidor', 'ruim: quem pega a chave pega tudo'],
            ],
            highlightRows: [2],
          },
          check: {
            type: 'multi',
            prompt: 'Quais práticas de armazenamento de senha estão corretas?',
            options: [
              'Usar Argon2 ou bcrypt, que são lentos de propósito',
              'Gerar um sal aleatório e único para cada usuário',
              'Guardar a senha criptografada com AES para poder recuperá-la no "esqueci minha senha"',
              'Usar o mesmo sal fixo para todos os usuários, escondido no código',
            ],
            answers: [0, 1],
            explanation:
              'Hash lento e sal único por usuário são o padrão. Senha criptografada é reversível: quem roubar a chave lê tudo. Recuperação de senha deve ser por redefinição, nunca por "mostrar a antiga". Um sal fixo e comum deixa a pré-computação valer para todos.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Guarde senhas com **hash lento (bcrypt, scrypt, Argon2) e sal único**. Depois do login, use **sessão** (revogação fácil) ou **token** (escala fácil, expiração curta). **JWT é assinado, não criptografado.**',
            '**MFA** protege contra senha roubada e **OAuth** evita que terceiros vejam a senha. Autenticar só responde "quem é você": a lição seguinte trata de "o que você pode fazer".',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Provar identidade', points: ['Hash lento + sal', 'MFA', 'OAuth / OIDC'], tone: 'green' },
            right: { title: 'Manter o login', points: ['Sessão: estado no servidor', 'JWT: estado no token', 'Expiração curta e renovação'], tone: 'violet' },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sd-autorizacao',
      title: 'Autorização',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Decidir o que cada usuário pode fazer: papéis, atributos, menor privilégio e a falha clássica do acesso a recurso alheio.',
      objectives: [
        'Distinguir autenticação (401) de autorização (403)',
        'Comparar RBAC e ABAC e saber quando cada um serve',
        'Aplicar o princípio do menor privilégio',
        'Reconhecer e corrigir uma falha de IDOR',
      ],
      steps: [
        {
          title: 'Trocar um número na URL',
          kind: 'problema',
          body: [
            'Lívia está logada na loja e abre seus pedidos em `/api/pedidos/1001`. Por curiosidade, ela troca o número para `1002` e vê o pedido, o endereço e o telefone de **outra pessoa**. O sistema sabia quem ela era, mas não conferiu se o pedido era dela.',
            'Esse erro é tão comum que tem nome: **IDOR** (referência direta insegura a objeto), a falha de autorização mais frequente em APIs.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'livia', label: 'Lívia (logada)', kind: 'user', x: 12, y: 50 },
              { id: 'api', label: 'API de pedidos', kind: 'server', x: 50, y: 50 },
              { id: 'db', label: 'Banco', kind: 'db', x: 86, y: 50 },
            ],
            edges: [
              { from: 'livia', to: 'api', label: 'GET /pedidos/1002' },
              { from: 'api', to: 'db', label: 'busca por id' },
            ],
            activeNodes: ['livia', 'api', 'db'],
            packets: [{ edge: 'livia>api', label: 'id 1002', color: 'coral' }],
            badges: [{ node: 'api', text: 'não checa o dono', tone: 'bad' }],
          },
        },
        {
          title: 'Quem é você × o que pode',
          kind: 'conceito',
          body: [
            '**Autenticação** responde "quem é você?"; **autorização** responde "você pode fazer **isto**, **neste** recurso?". A segunda acontece a cada requisição, e a primeira não a substitui.',
            'Os códigos HTTP ajudam a não confundir: **401** significa "não sei quem é você" (sem login ou token inválido); **403** significa "sei quem é você, mas não pode".',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'Código', 'Significado'],
            rows: [
              ['Sem token ou token expirado', '401', 'não autenticado'],
              ['Usuário comum chamando rota de admin', '403', 'autenticado, sem permissão'],
              ['Pedido de outra pessoa', '403 ou 404', 'sem permissão sobre o recurso'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'RBAC: permissões por papel',
          kind: 'conceito',
          body: [
            'No **RBAC** (controle de acesso baseado em papéis), você não dá permissões a pessoas, e sim a **papéis**: cliente, atendente, gerente, admin. Cada usuário recebe um ou mais papéis. Para mudar o que atendentes podem fazer, altera-se o papel num lugar só.',
            'É simples de entender e de auditar. O limite: ele não sabe falar de **este** recurso. "Atendente pode ver pedidos" é fácil; "atendente só vê pedidos da sua região" já não cabe em papéis.',
          ],
          visual: {
            type: 'table',
            columns: ['Papel', 'Ver pedido', 'Reembolsar', 'Gerir usuários'],
            rows: [
              ['cliente', 'só os seus', 'não', 'não'],
              ['atendente', 'sim', 'até R$ 100', 'não'],
              ['gerente', 'sim', 'sim', 'não'],
              ['admin', 'sim', 'sim', 'sim'],
            ],
            highlightCols: [0],
          },
        },
        {
          title: 'ABAC: regras com atributos',
          kind: 'conceito',
          body: [
            'No **ABAC** (baseado em atributos), a decisão é uma regra sobre atributos do usuário, do recurso e do contexto: "o atendente pode reembolsar se `pedido.região == usuario.região` **e** `valor <= 500` **e** em horário comercial".',
            'É mais expressivo e resolve o caso do dono do recurso, ao custo de regras mais difíceis de auditar. Na prática, muitos sistemas combinam: **papéis** para o grosso e **atributos** para exceções.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'RBAC pergunta "qual é o seu papel?". ABAC pergunta "dados os fatos desta requisição, a regra permite?".',
          },
          visual: {
            type: 'code',
            lang: 'js',
            code: {
              javascript: `function podeReembolsar(user, pedido) {\n  return user.papel === "atendente"\n    && pedido.regiao === user.regiao\n    && pedido.valor <= 500\n    && horarioComercial();\n}`,
              python: 'def pode_reembolsar(user, pedido):\n    return (user.papel == "atendente"\n        and pedido.regiao == user.regiao\n        and pedido.valor <= 500\n        and horario_comercial())',
              java: 'boolean podeReembolsar(Usuario user, Pedido pedido) {\n  return user.papel().equals("atendente")\n    && pedido.regiao().equals(user.regiao())\n    && pedido.valor() <= 500\n    && horarioComercial();\n}',
              csharp: 'bool PodeReembolsar(Usuario user, Pedido pedido) {\n  return user.Papel == "atendente"\n    && pedido.Regiao == user.Regiao\n    && pedido.Valor <= 500\n    && HorarioComercial();\n}',
            },
            highlight: [3, 4],
            note: 'Atributos do recurso (região, valor) entram na decisão.',
          },
        },
        {
          title: 'Menor privilégio',
          kind: 'conceito',
          body: [
            'O **princípio do menor privilégio** diz: cada pessoa, serviço ou chave recebe **só** o acesso necessário para sua tarefa. O serviço de relatórios só **lê** o banco; o de e-mail não precisa tocar em pagamentos.',
            'Quando algo é invadido, o estrago se limita ao que aquela identidade podia fazer. Um token de leitura vazado é um incidente; uma chave de administrador vazada é uma catástrofe.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Privilégio demais',
              points: ['Todo serviço com usuário admin do banco', 'Uma chave única para tudo', 'Vazou um: vazou tudo'],
              tone: 'coral',
            },
            right: {
              title: 'Menor privilégio',
              points: ['Relatórios: somente leitura', 'Uma credencial por serviço', 'Vazou um: dano contido'],
              tone: 'green',
            },
          },
        },
        {
          title: 'Consertando o IDOR',
          kind: 'exemplo',
          body: [
            'A correção é conferir o **dono** (ou a regra) **no servidor**, em toda busca por id. Esconder o botão no front-end ou usar ids difíceis de adivinhar (UUID) não resolve: quem vazar ou descobrir um id ainda acessa.',
            'O jeito mais robusto é já filtrar a consulta pelo usuário autenticado (`WHERE id = ? AND cliente_id = ?`). Se não achar, responda 404: assim você nem confirma que o pedido existe.',
          ],
          callout: {
            label: 'REPARE',
            text: 'UUID dificulta adivinhar, não substitui checagem. Autorização é sempre no servidor.',
          },
          visual: {
            type: 'code',
            lang: 'js',
            code: {
              javascript: `// vulnerável\nconst p = await db.pedido.buscar(req.params.id);\nres.json(p);\n\n// correto\nconst p = await db.pedido.buscar(\n  { id: req.params.id, clienteId: req.user.id });\nif (!p) return res.status(404).end();\nres.json(p);`,
              python: '# vulnerável\np = db.pedido.buscar(id_pedido)\nreturn jsonify(p)\n\n# correto\np = db.pedido.buscar(\n    id=id_pedido, cliente_id=usuario.id)\nif p is None:\n    abort(404)\nreturn jsonify(p)',
              java: '// vulnerável\nPedido p = db.pedido().buscar(id);\nreturn ResponseEntity.ok(p);\n\n// correto\nPedido p = db.pedido().buscar(\n    id, usuario.id());\nif (p == null) return ResponseEntity.notFound().build();\nreturn ResponseEntity.ok(p);',
              csharp: '// vulnerável\nvar p = await db.Pedido.BuscarAsync(id);\nreturn Ok(p);\n\n// correto\nvar p = await db.Pedido.BuscarAsync(\n    id, usuario.Id);\nif (p == null) return NotFound();\nreturn Ok(p);',
            },
            highlight: [2, 6, 7],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual é a defesa correta contra IDOR?',
            options: [
              'Trocar ids sequenciais por UUID e confiar que ninguém adivinha',
              'Esconder no front-end os links de pedidos alheios',
              'Verificar no servidor que o recurso pertence ao usuário autenticado',
              'Exigir que a requisição use HTTPS',
            ],
            answer: 2,
            explanation:
              'O servidor precisa checar a posse a cada requisição. UUID e front-end só escondem o caminho; HTTPS protege o trânsito mas não decide quem pode ver o quê.',
          },
        },
        {
          title: 'Defesa em camadas',
          kind: 'exemplo',
          body: [
            'Autorizar bem é fazer em mais de um lugar. O **gateway** barra o que é óbvio (sem token, papel errado para a rota). O **serviço** confere o recurso (é seu pedido?). E o **banco** pode reforçar, com contas de menor privilégio e, em alguns bancos, regras por linha.',
            'Assim, um erro numa camada não abre tudo. E cada decisão negada deve virar um **log de auditoria**: quem tentou o quê, quando.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'cli', label: 'Cliente', kind: 'client', x: 8, y: 50 },
              { id: 'gw', label: 'Gateway: papel e rota', kind: 'service', icon: 'shield', x: 34, y: 28 },
              { id: 'svc', label: 'Serviço: dono do recurso', kind: 'server', icon: 'shield-check', x: 60, y: 72 },
              { id: 'db', label: 'Banco: conta mínima', kind: 'db', x: 88, y: 28 },
            ],
            edges: [
              { from: 'cli', to: 'gw' },
              { from: 'gw', to: 'svc' },
              { from: 'svc', to: 'db' },
            ],
            activeNodes: ['gw', 'svc', 'db'],
            badges: [
              { node: 'gw', text: '401 / 403', tone: 'info' },
              { node: 'svc', text: '404 se não é seu', tone: 'ok' },
            ],
          },
        },
        {
          title: 'Sua vez: papel ou atributo?',
          kind: 'pratica',
          body: ['Para cada regra de negócio, pense se ela cabe num papel ou depende de atributos do recurso.'],
          visual: {
            type: 'table',
            columns: ['Regra', 'Melhor modelo'],
            rows: [
              ['Só admins gerenciam usuários', 'RBAC'],
              ['Cliente só vê os próprios pedidos', 'ABAC (dono do recurso)'],
              ['Gerente aprova despesa até R$ 5.000 do seu departamento', 'ABAC'],
            ],
            highlightCols: [1],
          },
          check: {
            type: 'mcq',
            prompt: 'A regra "um médico só acessa prontuários de pacientes da sua própria clínica" é mais naturalmente modelada por:',
            options: [
              'RBAC com um papel "médico" apenas',
              'ABAC, comparando o atributo clínica do médico e do prontuário',
              'Autenticação por MFA',
              'Criptografia em repouso',
            ],
            answer: 1,
            explanation:
              'O papel "médico" diz o que a pessoa é, mas a regra depende de um atributo do recurso (a clínica do paciente). Isso é ABAC. MFA e criptografia são outros controles.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**401** = não autenticado; **403** = autenticado sem permissão. **RBAC** dá permissões por papel; **ABAC** decide por atributos e cobre o "dono do recurso". Aplique o **menor privilégio** a pessoas, serviços e chaves.',
            '**IDOR** se evita checando a posse **no servidor**, em toda requisição, com defesa em camadas e log de auditoria. Próxima lição: proteger os dados e os segredos que sustentam tudo isso.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'RBAC', points: ['Papéis: cliente, atendente, admin', 'Simples de auditar', 'Não vê o recurso específico'], tone: 'violet' },
            right: { title: 'ABAC', points: ['Regras sobre atributos', 'Cobre dono, região, valor', 'Mais difícil de auditar'], tone: 'orange' },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sd-criptografia-segredos',
      title: 'Criptografia e segredos',
      minutes: 11,
      level: 'Avançado',
      summary: 'Proteger dados no caminho (TLS), no disco (em repouso) e as chaves e senhas do próprio sistema, inclusive trocando-as sem parar nada.',
      objectives: [
        'Explicar o que o TLS protege e o que ele não protege',
        'Diferenciar criptografia em trânsito e em repouso',
        'Guardar segredos num cofre, fora do código e do repositório',
        'Descrever uma rotação de segredos sem indisponibilidade',
      ],
      steps: [
        {
          title: 'A chave que foi parar no GitHub',
          kind: 'problema',
          body: [
            'Uma pessoa do time faz um commit com o arquivo `.env` por engano, e o repositório é público. Em 7 minutos, robôs que vasculham o GitHub encontram a chave de acesso do banco e começam a copiar dados. Apagar o commit depois não adianta: a chave **já foi vista**.',
            'Esse tipo de incidente mostra duas coisas: dados precisam ser protegidos em vários momentos, e os **segredos** (chaves, senhas, tokens) são o elo mais frágil.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '14:02:11', level: 'INFO', msg: 'commit enviado', fields: { arquivo: '.env', repo: 'publico' } },
              { ts: '14:09:40', level: 'WARN', msg: 'login no banco de IP desconhecido', fields: { usuario: 'app_prod' }, highlight: true },
              { ts: '14:10:02', level: 'ERROR', msg: 'exportação em massa', fields: { tabela: 'clientes', linhas: '1.200.000' }, highlight: true },
            ],
          },
        },
        {
          title: 'Em trânsito: TLS',
          kind: 'conceito',
          body: [
            'Os dados cruzam várias redes até o servidor, e qualquer ponto do caminho (Wi-Fi do café, provedor) pode espiar ou alterar. O **TLS**, o "S" do HTTPS, cria um canal **criptografado** e **autenticado**: ninguém no meio lê o conteúdo, e o cliente confirma que está falando com o servidor verdadeiro, graças ao **certificado**.',
            'Use TLS em tudo, **inclusive entre serviços internos**: redes internas também são invadidas.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'cli', label: 'Navegador', kind: 'client', x: 10, y: 50 },
              { id: 'rede', label: 'Internet / Wi-Fi', kind: 'box', icon: 'router', x: 48, y: 50 },
              { id: 'srv', label: 'Servidor', kind: 'server', x: 88, y: 50 },
            ],
            edges: [
              { from: 'cli', to: 'rede', label: 'bytes cifrados' },
              { from: 'rede', to: 'srv', label: 'bytes cifrados' },
            ],
            activeNodes: ['cli', 'rede', 'srv'],
            packets: [{ edge: 'cli>rede', label: 'x9$#@k', color: 'violet' }],
            badges: [{ node: 'rede', text: 'só vê lixo', tone: 'ok' }],
          },
        },
        {
          title: 'O aperto de mão do TLS',
          kind: 'exemplo',
          body: [
            'Criptografia **assimétrica** (par de chaves pública e privada) é lenta, mas permite combinar um segredo com um desconhecido. A **simétrica** (mesma chave nos dois lados) é muito mais rápida para os dados. O TLS usa as duas: no começo, troca de chaves e verificação do certificado; depois, **chave simétrica de sessão**.',
            'O certificado, assinado por uma autoridade confiável, prova que aquela chave pública pertence ao domínio. Sem essa verificação, um intermediário poderia se passar pelo servidor.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            lanes: [
              { label: 'Cliente', segments: [{ start: 0, end: 20, label: 'hello', tone: 'violet' }, { start: 60, end: 80, label: 'verifica cert.', tone: 'orange' }, { start: 80, end: 100, label: 'chave sessão', tone: 'green' }] },
              { label: 'Servidor', segments: [{ start: 20, end: 60, label: 'cert. + chave pública', tone: 'violet' }, { start: 100, end: 120, label: 'pronto', tone: 'green' }] },
              { label: 'Dados', segments: [{ start: 120, end: 200, label: 'tráfego com chave simétrica', tone: 'green' }] },
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Por que o TLS usa criptografia simétrica para os dados depois do aperto de mão?',
            options: [
              'Porque ela é muito mais rápida que a assimétrica',
              'Porque a assimétrica não permite criptografar nada',
              'Porque a chave simétrica é pública',
              'Porque certificados só funcionam com chave simétrica',
            ],
            answer: 0,
            explanation:
              'A assimétrica resolve a troca inicial de segredo entre desconhecidos, mas é cara. Com a chave de sessão combinada, a simétrica protege o volume de dados com custo baixo.',
          },
        },
        {
          title: 'Em repouso',
          kind: 'conceito',
          body: [
            'Dados **em repouso** são os que estão gravados: banco, backups, discos, buckets. Se alguém levar um disco ou um backup, o conteúdo não pode ser legível. Nesse caso a solução costuma ser **criptografia de disco/volume/banco**, quase automática nos provedores de nuvem.',
            'Ela protege contra roubo do meio físico ou do backup, **não** contra quem consegue acessar o banco já logado. Para campos muito sensíveis (documentos, cartão), some a criptografia **por campo** na aplicação, com chave separada.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Criptografia do volume',
              points: ['Transparente para a aplicação', 'Protege disco e backup roubados', 'Quem acessa o banco vê tudo em claro'],
              tone: 'violet',
            },
            right: {
              title: 'Criptografia por campo',
              points: ['Aplicação cifra antes de gravar', 'Até quem lê o banco vê só bytes', 'Busca e índices ficam mais difíceis'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'Onde guardar os segredos',
          kind: 'conceito',
          body: [
            'Segredos **nunca** vão no código nem no repositório. O caminho certo é um **cofre de segredos** (como Vault, AWS Secrets Manager ou equivalentes): a aplicação, ao subir, prova quem é e recebe os segredos de que precisa, com **controle de acesso e registro de uso**.',
            'Variáveis de ambiente são melhores que código, mas ainda vazam em dumps e logs. O cofre soma auditoria e permite entregar credenciais **temporárias**.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Código muda, repositório é copiado, logs são lidos por muita gente. Segredo vive num cofre e é entregue em tempo de execução.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'Aplicação', kind: 'server', x: 12, y: 50 },
              { id: 'cofre', label: 'Cofre de segredos', kind: 'service', icon: 'lock', x: 52, y: 50 },
              { id: 'db', label: 'Banco', kind: 'db', x: 88, y: 50 },
            ],
            edges: [
              { from: 'app', to: 'cofre', label: '1. pede senha do banco' },
              { from: 'app', to: 'db', label: '2. conecta' },
            ],
            activeNodes: ['app', 'cofre', 'db'],
            packets: [{ edge: 'app>cofre', label: 'identidade', color: 'violet' }],
            badges: [{ node: 'cofre', text: 'auditado', tone: 'ok' }],
          },
        },
        {
          title: 'Rotação sem parar nada',
          kind: 'problema',
          body: [
            'Segredos precisam ser **trocados** periodicamente e, na hora, se houver suspeita de vazamento. Trocar a senha do banco de uma vez derrubaria todas as instâncias que ainda usam a antiga.',
            'A rotação segura tem **sobreposição**: cria-se a chave nova, aceitam-se **as duas**, migram-se os clientes e só então revoga-se a antiga. Quanto mais automática, menos medo se tem de trocar.',
          ],
          visual: {
            type: 'timeline',
            unit: 'min',
            lanes: [
              { label: 'Chave antiga', segments: [{ start: 0, end: 30, label: 'em uso', tone: 'violet' }, { start: 30, end: 45, label: 'só aceita', tone: 'orange' }] },
              { label: 'Chave nova', segments: [{ start: 15, end: 30, label: 'criada, aceita', tone: 'orange' }, { start: 30, end: 60, label: 'em uso', tone: 'green' }] },
              { label: 'Clientes', segments: [{ start: 15, end: 30, label: 'migrando', tone: 'coral' }] },
            ],
            total: 60,
          },
        },
        {
          title: 'Vazou. E agora?',
          kind: 'pratica',
          body: [
            'A chave do `.env` já está pública. A ordem importa: primeiro **conter**, depois investigar e limpar. Reescrever o histórico do Git não desfaz o vazamento, porque cópias já existem.',
          ],
          visual: {
            type: 'table',
            columns: ['Ação', 'Resolve o vazamento?'],
            rows: [
              ['Apagar o arquivo num novo commit', 'não: continua no histórico'],
              ['Reescrever o histórico do Git', 'não: cópias já foram feitas'],
              ['Revogar e rotacionar a chave', 'sim: a chave vazada deixa de valer'],
              ['Auditar o que a chave acessou', 'necessário para dimensionar o dano'],
            ],
            highlightRows: [2],
          },
          check: {
            type: 'mcq',
            prompt: 'Uma chave de API foi enviada num repositório público. Qual é a primeira ação?',
            options: [
              'Apagar o arquivo e fazer um novo commit',
              'Revogar a chave e emitir outra, depois auditar os acessos',
              'Esperar para ver se alguém usa',
              'Tornar o repositório privado e seguir normalmente',
            ],
            answer: 1,
            explanation:
              'Assuma que a chave está comprometida desde o primeiro segundo. Só a revogação a invalida; apagar commit ou privar o repo não desfaz cópias. Em seguida, audite os logs de uso para saber o que foi acessado.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Em trânsito**: TLS em tudo, até entre serviços. **Em repouso**: criptografia de volume, mais criptografia por campo para o que é muito sensível. Sempre separe a **chave** do **dado** que ela protege.',
            '**Segredos** vivem num cofre, com acesso mínimo e auditoria, e são **rotacionados** com sobreposição. Próxima etapa: como ter confiança de que o código que vai ao ar funciona, com testes.',
          ],
          visual: {
            type: 'table',
            columns: ['Momento', 'Proteção', 'Contra quê'],
            rows: [
              ['Em trânsito', 'TLS', 'espionar e alterar na rede'],
              ['Em repouso', 'criptografia de volume e de campo', 'disco ou backup roubado'],
              ['Segredos', 'cofre + rotação', 'chave vazada e esquecida'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sd-estrategia-de-testes',
      title: 'Estratégia de testes',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Que tipos de teste escrever, em que proporção, como garantir que serviços se entendem e como saber o limite do sistema sob carga.',
      objectives: [
        'Descrever a pirâmide de testes e por que a base é larga',
        'Comparar testes unitários, de integração e ponta a ponta',
        'Explicar o teste de contrato entre serviços',
        'Distinguir teste de carga, estresse, resistência e pico',
      ],
      steps: [
        {
          title: 'Tudo verde, produção quebrada',
          kind: 'problema',
          body: [
            'O time de Pedidos renomeou o campo `valor` para `total` na resposta da API. Os testes unitários de Pedidos passaram. Os de Pagamentos também. No ar, o checkout quebrou: Pagamentos ainda esperava `valor`.',
            'Cada serviço estava correto sozinho. O defeito morava **entre** eles, e os testes não olhavam para lá. Uma estratégia de testes decide **o que** testar, **onde** e **com que custo**.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'ped', label: 'Pedidos (testes ok)', kind: 'service', x: 14, y: 50 },
              { id: 'pag', label: 'Pagamentos (testes ok)', kind: 'service', x: 84, y: 50 },
            ],
            edges: [{ from: 'ped', to: 'pag', label: '{ total: 90 }' }],
            activeNodes: ['ped', 'pag'],
            packets: [{ edge: 'ped>pag', label: 'total', color: 'coral' }],
            badges: [{ node: 'pag', text: 'espera "valor"', tone: 'bad' }],
          },
        },
        {
          title: 'A pirâmide de testes',
          kind: 'conceito',
          body: [
            'A **pirâmide de testes** sugere muitos testes **unitários** na base (rápidos e baratos), uma quantidade média de **integração** no meio e poucos testes **ponta a ponta** (E2E) no topo (lentos e frágeis).',
            'Quanto mais alto, mais o teste se parece com o uso real, mas também mais lento, caro e instável. Inverter a pirâmide (quase só E2E) resulta em uma suíte que leva uma hora e falha sem motivo.',
          ],
          visual: {
            type: 'chart',
            kind: 'bar',
            yLabel: 'testes (proporção sugerida)',
            categories: ['Unitários', 'Integração', 'Ponta a ponta'],
            series: [{ name: 'quantidade', values: [70, 20, 10], tone: 'green' }],
          },
        },
        {
          title: 'Os três andares',
          kind: 'conceito',
          body: [
            'O **unitário** testa uma função ou classe isolada, sem rede nem banco, em milissegundos. O de **integração** junta peças reais (seu código + banco de verdade, por exemplo). O **E2E** simula o usuário percorrendo o sistema inteiro.',
            'Cada nível pega defeitos que o anterior não alcança: lógica errada, "encaixe" errado, fluxo quebrado. Por isso se usam os três, na proporção certa.',
          ],
          visual: {
            type: 'table',
            columns: ['Tipo', 'Velocidade', 'Fragilidade', 'Pega'],
            rows: [
              ['Unitário', 'ms', 'baixa', 'lógica de uma função'],
              ['Integração', 'segundos', 'média', 'código + banco/filas'],
              ['Ponta a ponta', 'minutos', 'alta', 'fluxo completo do usuário'],
            ],
            highlightCols: [1, 2],
          },
        },
        {
          title: 'Teste de contrato',
          kind: 'conceito',
          body: [
            'No **teste de contrato**, quem consome a API (Pagamentos) registra o que espera receber: campos, tipos, códigos. Esse contrato vira um teste que roda **no pipeline de quem fornece** (Pedidos). Se Pedidos renomear `valor` para `total`, o teste **falha antes do deploy**.',
            'É muito mais barato que subir os dois serviços inteiros num E2E, e pega exatamente o defeito do nosso problema inicial.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Contrato = o consumidor diz o que usa, o fornecedor prova que continua entregando. O erro aparece no CI, não em produção.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'pag', label: 'Pagamentos (consumidor)', kind: 'service', x: 14, y: 28 },
              { id: 'ctr', label: 'Contrato: precisa de "valor"', kind: 'box', icon: 'file-text', x: 50, y: 72 },
              { id: 'ped', label: 'Pedidos (fornecedor)', kind: 'service', x: 86, y: 28 },
            ],
            edges: [
              { from: 'pag', to: 'ctr', label: 'publica' },
              { from: 'ctr', to: 'ped', label: 'roda no CI' },
            ],
            activeNodes: ['pag', 'ctr', 'ped'],
            packets: [{ edge: 'ctr>ped', label: 'valor?', color: 'violet' }],
            badges: [{ node: 'ped', text: 'falha no CI', tone: 'bad' }],
          },
          check: {
            type: 'mcq',
            prompt: 'Num teste de contrato, quem define o que a API precisa retornar?',
            options: [
              'O fornecedor, sozinho, sem consultar ninguém',
              'O consumidor, registrando o que realmente usa',
              'O balanceador de carga',
              'O banco de dados',
            ],
            answer: 1,
            explanation:
              'No contrato dirigido pelo consumidor, quem usa a API declara os campos de que depende; o fornecedor roda essa verificação a cada mudança e descobre cedo se vai quebrá-los.',
          },
        },
        {
          title: 'Teste de carga',
          kind: 'conceito',
          body: [
            'Funcionar para um usuário não é funcionar para 10 mil. O **teste de carga** simula tráfego crescente para descobrir **até onde** o sistema aguenta e o que cede primeiro (CPU, banco, fila). Meça sempre latência **p95/p99**, taxa de erros e vazão.',
            'O gráfico mostra o clássico "joelho": a latência é estável até certo ponto e depois dispara. A capacidade útil fica **antes** do joelho, com folga.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'requisições/s',
            yLabel: 'p95 (ms)',
            series: [
              {
                name: 'p95',
                points: [[100, 80], [300, 85], [500, 95], [700, 120], [900, 400], [1000, 1500]],
                tone: 'coral',
              },
            ],
            markers: [{ x: 700, label: 'limite seguro' }],
          },
        },
        {
          title: 'Quatro jeitos de apertar',
          kind: 'exemplo',
          body: [
            'Cada teste de carga responde a uma pergunta diferente. **Carga**: aguenta o dia normal e o pico previsto? **Estresse**: onde quebra e como quebra (degrada com elegância ou cai de vez)? **Resistência (soak)**: aguenta horas sem vazar memória ou conexões? **Pico (spike)**: aguenta um salto súbito, como o início de uma promoção?',
          ],
          visual: {
            type: 'table',
            columns: ['Teste', 'Como é', 'Pergunta'],
            rows: [
              ['Carga', 'sobe até o esperado e mantém', 'aguenta o dia normal?'],
              ['Estresse', 'sobe até quebrar', 'onde e como falha?'],
              ['Resistência', 'carga moderada por horas', 'há vazamento de recursos?'],
              ['Pico', 'salto súbito de tráfego', 'recupera rápido?'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Onde cada teste roda',
          kind: 'exemplo',
          body: [
            'Teste lento atrapalha quem espera o resultado. Regra: o que é **rápido e barato** roda a cada commit; o que é **caro** roda menos vezes. Unitários e de contrato em todo commit; integração em todo pull request; E2E e carga antes de liberar ou à noite.',
            'Testes **instáveis** (às vezes passam, às vezes não) são veneno: o time passa a ignorar falhas. Conserte ou apague.',
          ],
          visual: {
            type: 'timeline',
            unit: 'min',
            lanes: [
              { label: 'Commit', segments: [{ start: 0, end: 3, label: 'unit + contrato', tone: 'green' }] },
              { label: 'Pull request', segments: [{ start: 3, end: 10, label: 'integração', tone: 'violet' }] },
              { label: 'Antes do deploy', segments: [{ start: 10, end: 25, label: 'E2E', tone: 'orange' }] },
              { label: 'Noturno', segments: [{ start: 25, end: 60, label: 'carga e resistência', tone: 'coral' }] },
            ],
          },
        },
        {
          title: 'Sua vez: qual teste pegaria?',
          kind: 'pratica',
          body: ['Associe cada defeito ao teste mais barato que o pegaria.'],
          visual: {
            type: 'table',
            columns: ['Defeito', 'Teste mais barato'],
            rows: [
              ['Função de desconto soma errado', 'unitário'],
              ['Campo da API renomeado', 'contrato'],
              ['Memória que vaza após 6 horas', 'resistência (soak)'],
            ],
            highlightCols: [1],
          },
          check: {
            type: 'multi',
            prompt: 'Quais afirmações sobre a estratégia de testes estão corretas?',
            options: [
              'Muitos unitários, alguns de integração e poucos E2E é uma proporção saudável',
              'Teste de contrato dispensa qualquer outro tipo de teste',
              'Um teste instável deve ser consertado ou removido',
              'Teste de carga deve usar médias de latência, nunca p95 ou p99',
            ],
            answers: [0, 2],
            explanation:
              'A pirâmide é uma boa regra de partida e testes instáveis corroem a confiança. O contrato cobre só a interface entre serviços. A média esconde a cauda: p95 e p99 mostram o que os usuários mais lentos sentem.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Pirâmide**: muitos unitários, alguns de integração, poucos E2E. **Contrato** guarda o encaixe entre serviços e falha no CI. **Carga, estresse, resistência e pico** mostram os limites reais e usam p95/p99.',
            'Rode o barato a cada commit e o caro menos vezes. Com testes confiáveis, dá para automatizar a entrega: é o assunto da lição final da fase.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Base da pirâmide', points: ['Unitários e contrato', 'Rápidos, a cada commit', 'Muitos e baratos'], tone: 'green' },
            right: { title: 'Topo da pirâmide', points: ['E2E e carga', 'Lentos e caros', 'Poucos, antes do deploy'], tone: 'orange' },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 5 ============================ */
    {
      id: 'sd-ci-cd-deploys',
      title: 'CI/CD e deploys',
      minutes: 12,
      level: 'Avançado',
      summary: 'Do commit à produção com automação, estratégias de deploy (blue-green e canário), rollback e mudanças de banco sem parar o sistema.',
      objectives: [
        'Descrever as etapas de um pipeline de CI/CD',
        'Comparar blue-green e canário e saber quando usar cada um',
        'Planejar rollback e usar feature flags',
        'Aplicar o padrão expandir e contrair numa migração de banco',
      ],
      steps: [
        {
          title: 'Sexta, 17h, 12 minutos fora do ar',
          kind: 'problema',
          body: [
            'Todo mês o time faz um deploy "manual": para o servidor, copia os arquivos, roda scripts, sobe de novo. Na sexta, às 17h, alguém esquece um passo. São 12 minutos fora do ar e nenhum plano de volta.',
            'A resposta é automatizar o caminho do commit até a produção e **trocar grandes saltos raros por muitos passos pequenos e seguros**.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'deploys por mês', value: 1, tone: 'bad', delta: 'grandes e arriscados' },
              { label: 'fora do ar no deploy', value: 12, unit: 'min', tone: 'bad' },
              { label: 'plano de volta', value: 'nenhum', tone: 'bad' },
            ],
          },
        },
        {
          title: 'O pipeline',
          kind: 'conceito',
          body: [
            '**CI** (integração contínua): a cada commit, o sistema compila, roda os testes e análises de segurança. **CD** (entrega ou implantação contínua): o resultado aprovado vira um **artefato imutável** (uma imagem de contêiner) e é levado a homologação e produção.',
            'Princípio importante: **construa uma vez, implante o mesmo artefato em todos os ambientes**. A diferença entre ambientes fica na configuração, nunca num novo build.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'git', label: 'Commit', kind: 'client', icon: 'git-branch', x: 8, y: 28 },
              { id: 'ci', label: 'Build + testes', kind: 'service', icon: 'cog', x: 34, y: 72 },
              { id: 'reg', label: 'Artefato (imagem)', kind: 'box', icon: 'package', x: 60, y: 28 },
              { id: 'prod', label: 'Produção', kind: 'server', x: 88, y: 72 },
            ],
            edges: [
              { from: 'git', to: 'ci' },
              { from: 'ci', to: 'reg', label: 'aprovou' },
              { from: 'reg', to: 'prod', label: 'deploy' },
            ],
            activeNodes: ['git', 'ci', 'reg', 'prod'],
            packets: [{ edge: 'git>ci', label: 'push', color: 'green' }],
            badges: [{ node: 'ci', text: 'falhou = não segue', tone: 'info' }],
          },
        },
        {
          title: 'Blue-green',
          kind: 'conceito',
          body: [
            'No **blue-green**, existem dois ambientes completos: o **azul** (atual) e o **verde** (versão nova). Você sobe e testa o verde sem ninguém usá-lo e depois **vira a chave** do balanceador de uma vez. Se algo der errado, vira de volta em segundos.',
            'Vantagem: troca instantânea e rollback trivial. Custo: **o dobro de infraestrutura** durante o deploy, e o banco de dados é compartilhado pelos dois (cuidado com as migrações).',
          ],
          visual: deployFlow({
            nodes: [
              { id: 'users', label: 'Usuários', kind: 'user', x: 10, y: 50 },
              { id: 'lb', label: 'Balanceador', kind: 'service', icon: 'split', x: 40, y: 50 },
              { id: 'v1', label: 'Azul (v1)', kind: 'server', x: 86, y: 24 },
              { id: 'v2', label: 'Verde (v2)', kind: 'server', x: 86, y: 76 },
            ],
            activeNodes: ['users', 'lb', 'v2'],
            activeEdges: ['users>lb', 'lb>v2'],
            packets: [{ edge: 'lb>v2', label: '100%', color: 'green' }],
            badges: [
              { node: 'v1', text: 'espera, pronto p/ voltar', tone: 'info' },
              { node: 'v2', text: 'recebe tudo', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'Canário',
          kind: 'conceito',
          body: [
            'No **canário** (canary), a versão nova recebe **uma fatia pequena** do tráfego real, como 5%, enquanto você observa taxa de erros, latência e métricas de negócio. Se estiver saudável, aumenta (25%, 50%, 100%); se piorar, o tráfego volta todo para a versão antiga.',
            'Menos custo que o blue-green e **limita o estrago**: um bug afeta 5% dos usuários, não todos. Exige boa observabilidade e automação para decidir rápido.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Blue-green troca tudo de uma vez com volta instantânea. Canário vai aos poucos e testa com usuários reais antes de comprometer todos.',
          },
          visual: deployFlow({
            activeNodes: ['users', 'lb', 'v1', 'v2'],
            activeEdges: ['users>lb', 'lb>v1', 'lb>v2'],
            packets: [
              { edge: 'lb>v1', label: '95%', color: 'violet' },
              { edge: 'lb>v2', label: '5%', color: 'orange' },
            ],
            badges: [
              { node: 'v1', text: 'erros 0,2%', tone: 'ok' },
              { node: 'v2', text: 'erros 0,2%: sobe', tone: 'ok' },
            ],
          }),
          check: {
            type: 'mcq',
            prompt: 'Durante um canário de 5%, os erros da versão nova sobem de 0,2% para 6%. O que fazer?',
            options: [
              'Continuar até 100% para coletar mais dados',
              'Devolver o tráfego à versão antiga e investigar',
              'Desligar o monitoramento para não gerar alarmes',
              'Aumentar para 50% para ver se normaliza',
            ],
            answer: 1,
            explanation:
              'A razão do canário é limitar o dano. Com erros 30 vezes maiores, o correto é voltar o tráfego para a versão estável (rollback) e investigar com calma.',
          },
        },
        {
          title: 'Rollback e feature flags',
          kind: 'exemplo',
          body: [
            'Todo deploy precisa de um plano de volta **pronto antes** de começar: manter a versão anterior disponível e saber exatamente como reverter. Reverter código é fácil; reverter **dados** já alterados não é, e por isso o banco merece cuidado especial.',
            'As **feature flags** separam "implantar" de "liberar": o código vai para produção desligado, e a funcionalidade é ligada para 1%, 10%, 100% dos usuários. Se der problema, desliga a flag em segundos, sem novo deploy.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: {
              javascript: `if (flags.isOn("novo-checkout", user)) {\n  return checkoutNovo(user);\n}\nreturn checkoutAntigo(user);\n\n// painel: novo-checkout = 10% dos usuarios\n// problema? desliga a flag (sem deploy)`,
              python: 'if flags.is_on("novo-checkout", user):\n    return checkout_novo(user)\nreturn checkout_antigo(user)\n\n# painel: novo-checkout = 10% dos usuarios\n# problema? desliga a flag (sem deploy)',
              java: 'if (flags.isOn("novo-checkout", user)) {\n  return checkoutNovo(user);\n}\nreturn checkoutAntigo(user);\n\n// painel: novo-checkout = 10% dos usuarios\n// problema? desliga a flag (sem deploy)',
              csharp: 'if (flags.IsOn("novo-checkout", user)) {\n  return CheckoutNovo(user);\n}\nreturn CheckoutAntigo(user);\n\n// painel: novo-checkout = 10% dos usuarios\n// problema? desliga a flag (sem deploy)',
            },
            highlight: { javascript: [1, 2, 4], python: [1, 2, 3], java: [1, 2, 4], csharp: [1, 2, 4] },
          },
        },
        {
          title: 'O banco no meio do deploy',
          kind: 'problema',
          body: [
            'Durante um deploy, as versões antiga e nova **convivem** (blue-green e canário têm as duas no ar) e usam o **mesmo banco**. Se a migração renomeia a coluna `nome` para `nome_completo`, a versão antiga, que ainda lê `nome`, **quebra no instante** em que a migração roda.',
            'Pior: comandos que travam a tabela (por exemplo, reescrever milhões de linhas numa só transação) bloqueiam leituras e escritas. A migração tem de funcionar com os **dois códigos ao mesmo tempo**.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'v1', label: 'Versão 1: lê "nome"', kind: 'server', x: 14, y: 26 },
              { id: 'v2', label: 'Versão 2: lê "nome_completo"', kind: 'server', x: 14, y: 76 },
              { id: 'db', label: 'Banco (único)', kind: 'db', x: 82, y: 50 },
            ],
            edges: [
              { from: 'v1', to: 'db', label: 'SELECT nome' },
              { from: 'v2', to: 'db', label: 'SELECT nome_completo' },
            ],
            activeNodes: ['v1', 'v2', 'db'],
            badges: [
              { node: 'db', text: 'RENAME nome → nome_completo', tone: 'warn' },
              { node: 'v1', text: 'erro: coluna não existe', tone: 'bad' },
            ],
          },
        },
        {
          title: 'Expandir e contrair',
          kind: 'exemplo',
          body: [
            'A saída é dividir a mudança em etapas compatíveis nos dois sentidos. **Expandir**: adicione a coluna nova (sem remover a antiga). Faça o código gravar nos dois, **preencha** as linhas antigas em lotes pequenos, passe a ler da nova. Só quando **nenhuma** versão usa a antiga, **contraia**: remova a coluna.',
            'Cada etapa é um deploy comum, reversível, sem janela de manutenção. É mais passos do que um `RENAME`, mas nenhum usuário percebe.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Remover (contrair) é sempre o último passo, num deploy posterior ao que parou de usar a coluna.',
          },
          visual: migracao([0, 1, 2], 'As três primeiras fases (expandir): tudo compatível com v1 e v2.'),
        },
        {
          title: 'Sua vez: a ordem da migração',
          kind: 'pratica',
          body: ['Veja a sequência completa e tente reconstituí-la na ordem em que acontece.'],
          visual: migracao([0, 1, 2, 3, 4], 'Da expansão à contração: cinco fases, cada uma segura sozinha.'),
          check: {
            type: 'order',
            prompt: 'Ordene as etapas de renomear a coluna `nome` para `nome_completo` sem downtime.',
            items: [
              'Criar a coluna nome_completo (aceitando nulo)',
              'Gravar nas duas colunas a partir do código novo',
              'Preencher em lotes as linhas antigas',
              'Passar a ler de nome_completo',
              'Remover a coluna nome',
            ],
            explanation:
              'Expandir primeiro (coluna nova), depois escrever nos dois lados, preencher o histórico, trocar a leitura e só no fim contrair, quando nada mais depende da coluna antiga.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**CI/CD** automatiza build, teste e entrega de um **artefato único**. **Blue-green** troca tudo com volta instantânea; **canário** libera aos poucos e limita o dano; **feature flags** separam deploy de lançamento. Tenha sempre um plano de rollback.',
            'No banco, **expanda, migre, contraia**: nunca renomeie ou remova numa única mudança com versões convivendo. Fase concluída: hora do desafio de segurança e entrega.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Blue-green', points: ['Dois ambientes completos', 'Troca instantânea e volta fácil', 'Dobro de infraestrutura'], tone: 'violet' },
            right: { title: 'Canário', points: ['Fatia de tráfego real', 'Dano limitado, decisão por métricas', 'Exige observabilidade'], tone: 'orange' },
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: seguro e entregue',
    intro:
      'Dez questões sobre autenticação, autorização, segredos, testes e deploys. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual afirmação sobre um JWT assinado com HS256 está correta?',
        options: [
          'O payload é criptografado, então é seguro guardar a senha nele',
          'O payload é legível por qualquer pessoa com o token; a assinatura impede alteração',
          'A assinatura impede que o token seja copiado e reutilizado',
          'O servidor precisa consultar o banco para validar a assinatura',
        ],
        answer: 1,
        explanation:
          'JWT é assinado, não criptografado, por padrão. Qualquer um decodifica o payload (base64), mas não consegue alterá-lo sem invalidar a assinatura. Um token roubado ainda pode ser reutilizado até expirar, e a validação usa só a chave, sem banco.',
      },
      {
        type: 'multi',
        prompt: 'Quais práticas formam uma boa estratégia para guardar senhas de usuários?',
        options: [
          'Hash com Argon2 ou bcrypt',
          'Sal aleatório e único por usuário',
          'SHA-256 sem sal, por ser rápido',
          'Criptografar com AES para poder mostrar a senha no "esqueci minha senha"',
          'Comparar o hash da senha digitada com o hash guardado',
        ],
        answers: [0, 1, 4],
        explanation:
          'Hash lento + sal único + comparação de hashes é o padrão. SHA-256 sem sal é rápido demais (bom para o atacante) e criptografia reversível significa que quem roubar a chave lê todas as senhas.',
      },
      {
        type: 'output',
        prompt: 'O que o algoritmo escreve? (`base64Decode` devolve o texto original; `jsonDecode` converte JSON em objeto.)',
        code: 'token ← "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiIsInJvbGUiOiJ1c2VyIn0.assinatura"\nparte ← token.split(".")[1]\ndados ← jsonDecode(base64Decode(parte))\nescreva dados.role',
        answer: 'user',
        explanation:
          'A segunda parte do token é o payload: base64 de `{"sub":"42","role":"user"}`. Qualquer um decodifica isso sem chave nenhuma, e é por isso que o JWT não guarda segredos. O campo `role` vale "user".',
      },
      {
        type: 'bugline',
        prompt: 'A rota abaixo devolve a fatura do cliente logado, mas qualquer usuário autenticado lê faturas alheias. Em qual linha está o bug?',
        code: {
          javascript: 'app.get("/faturas/:id", autenticar, async (req, res) => {\n  const usuario = req.user;\n  const fatura = await db.faturas.buscar({ id: req.params.id });\n  if (!fatura) return res.status(404).end();\n  res.json(fatura);\n});',
          python: '@app.get("/faturas/{id}")\nasync def obter_fatura(id: str, usuario: Usuario = Depends(autenticar)):\n    fatura = await db.faturas.buscar(id=id)\n    if fatura is None:\n        raise HTTPException(status_code=404)\n    return fatura',
          java: '@GetMapping("/faturas/{id}")\nFatura obter(@PathVariable String id, @AuthenticationPrincipal Usuario usuario) {\n  Fatura fatura = db.faturas().buscar(id);\n  if (fatura == null) throw new NotFoundException();\n  return fatura;\n}',
          csharp: '[HttpGet("/faturas/{id}")]\nasync Task<IActionResult> Obter(string id, Usuario usuario) {\n  var fatura = await db.Faturas.BuscarAsync(id);\n  if (fatura == null) return NotFound();\n  return Ok(fatura);\n}',
        },
        answer: 3,
        explanation:
          'A busca usa só o id vindo da URL e nunca compara com o usuário autenticado (IDOR). Deveria filtrar também por {{js=`clienteId: usuario.id` | py=`cliente_id=usuario.id` | java=`usuario.id()` | cs=`usuario.Id`}}, de modo que faturas alheias nem sejam encontradas.',
      },
      {
        type: 'mcq',
        prompt: 'Uma chave de acesso do banco foi parar num repositório público há 10 minutos. Qual é a primeira medida?',
        options: [
          'Fazer um commit apagando o arquivo',
          'Reescrever o histórico do Git e forçar o push',
          'Revogar a chave e emitir uma nova, depois auditar o que foi acessado',
          'Tornar o repositório privado e acompanhar',
        ],
        answer: 2,
        explanation:
          'Chave exposta deve ser considerada comprometida: só revogar a invalida. Apagar commit ou reescrever histórico não afeta cópias já feitas. A auditoria dos logs dimensiona o dano.',
      },
      {
        type: 'mcq',
        prompt:
          'Pedidos renomeou um campo e quebrou Pagamentos, mesmo com os testes unitários dos dois serviços passando. Qual teste barato teria pego isso antes do deploy?',
        options: [
          'Teste de resistência (soak) de Pedidos',
          'Teste de contrato dirigido pelo consumidor, rodando no CI de Pedidos',
          'Teste de estresse do banco de dados',
          'Mais testes unitários em Pagamentos',
        ],
        answer: 1,
        explanation:
          'O defeito estava no encaixe entre serviços. O contrato registra o que Pagamentos usa e falha no pipeline de Pedidos assim que o campo muda. Testes unitários isolados e de carga não olham essa interface.',
      },
      {
        type: 'numeric',
        prompt:
          'Uma senha de 8 caracteres usa 36 símbolos (a–z e 0–9), guardada com hash rápido sem sal. O atacante testa 1 bilhão (10^9) de palpites por segundo. Quantos **minutos**, no máximo, para percorrer todas as combinações? (Use 60 s por minuto; 36^8 = 2.821.109.907.456.)',
        answer: 47,
        tolerancePercent: 2,
        unit: 'min',
        explanation:
          '36^8 ≈ 2,82 × 10^12 combinações. Dividindo por 10^9 por segundo: ≈ 2.821 s. Dividindo por 60: ≈ 47 minutos. Com um hash lento de 100 ms por tentativa e sal, o mesmo ataque fica milhões de vezes mais caro.',
      },
      {
        type: 'order',
        prompt: 'Ordene as etapas de um deploy canário bem-sucedido.',
        items: [
          'Enviar a versão nova para uma pequena fatia do tráfego (5%)',
          'Comparar erros e latência com a versão estável',
          'Aumentar a fatia gradualmente (25%, 50%)',
          'Direcionar 100% do tráfego para a versão nova',
          'Desativar a versão antiga',
        ],
        explanation:
          'Começa pequeno, observa métricas, só então amplia e, depois de todo o tráfego migrado e estável, aposenta a versão antiga. Desligar a antiga antes de terminar tiraria o plano de rollback.',
      },
      {
        type: 'bugline',
        prompt:
          'Esta migração roda no mesmo deploy em que o código novo sobe, enquanto a versão antiga ainda atende usuários e lê a coluna `nome`. Em qual linha está o problema?',
        code: '-- release 42\nALTER TABLE usuarios ADD COLUMN nome_completo text;\nUPDATE usuarios SET nome_completo = nome WHERE id BETWEEN 1 AND 10000;\nALTER TABLE usuarios DROP COLUMN nome;',
        answer: 4,
        explanation:
          'Remover `nome` no mesmo release quebra a versão antiga, que ainda lê essa coluna. Remoção (contrair) só vem em um deploy posterior, depois que nenhuma versão usa a coluna. Adicionar a coluna e preencher em lotes está certo.',
      },
      {
        type: 'order',
        prompt: 'Ordene a migração segura (expandir e contrair) para trocar o tipo de uma coluna sem downtime.',
        items: [
          'Criar a nova coluna ao lado da antiga',
          'Passar o código a gravar nas duas colunas',
          'Preencher em lotes as linhas antigas na coluna nova',
          'Passar o código a ler apenas da coluna nova',
          'Remover a coluna antiga',
        ],
        explanation:
          'Cada etapa é compatível com a versão anterior do código. A coluna antiga só pode ser removida no fim, quando nada mais a lê nem escreve; fazer isso antes quebraria quem ainda a usa.',
      },
    ],
  },
};
