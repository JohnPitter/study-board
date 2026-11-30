/* Arquivo GERADO por scripts/gen-manifest.ts — não edite à mão (rode `npm run manifest`). */
import type { DisciplineMeta } from './meta';

export const manifest: DisciplineMeta[] = [
  {
    "id": "pensamento",
    "title": "Pensamento de Programação",
    "tagline": "Aprenda a transformar problemas do dia a dia em passos que um computador entende.",
    "color": "green",
    "icon": "brain",
    "level": "base",
    "phases": [
      {
        "id": "pensamento-f1",
        "title": "Pensar como programador",
        "summary": "Entrada, processamento e saída; quebrar problemas em partes; e escrever algoritmos em português claro.",
        "status": "pronto",
        "lessons": [
          {
            "id": "pensamento-entrada-processamento-saida",
            "title": "Entrada, processamento e saída",
            "minutes": 8,
            "level": "Iniciante",
            "summary": "Todo programa recebe algo, faz um trabalho e devolve um resultado.",
            "stepCount": 7
          },
          {
            "id": "pensamento-decomposicao",
            "title": "Quebrando problemas em partes",
            "minutes": 9,
            "level": "Iniciante",
            "summary": "Decomposição: transformar um problema assustador numa lista de tarefas pequenas.",
            "stepCount": 7
          },
          {
            "id": "pensamento-pseudocodigo",
            "title": "Algoritmos em português: pseudocódigo",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Sequência, precisão e ambiguidade: o computador faz exatamente o que foi dito.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: pensar como programador",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "pensamento-f2",
        "title": "Lógica de programação",
        "summary": "Condições, repetições e operadores lógicos: como decidir e repetir sem se perder.",
        "status": "pronto",
        "lessons": [
          {
            "id": "pensamento-variaveis-tipos",
            "title": "Variáveis e tipos de dados",
            "minutes": 9,
            "level": "Iniciante",
            "summary": "Variáveis são caixinhas com nome; cada valor tem um tipo que define o que dá para fazer com ele.",
            "stepCount": 7
          },
          {
            "id": "pensamento-condicionais",
            "title": "Condicionais e lógica booleana",
            "minutes": 11,
            "level": "Iniciante",
            "summary": "if/else, comparações e os operadores E, OU e NÃO: como o programa decide o que fazer.",
            "stepCount": 8
          },
          {
            "id": "pensamento-lacos",
            "title": "Laços de repetição",
            "minutes": 11,
            "level": "Iniciante",
            "summary": "while e for repetem um bloco até uma condição deixar de valer.",
            "stepCount": 8
          },
          {
            "id": "pensamento-funcoes",
            "title": "Funções: entrada, saída e reuso",
            "minutes": 11,
            "level": "Iniciante",
            "summary": "Função é um bloco com nome que recebe entradas, devolve uma saída e pode ser usado quantas vezes quiser.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: lógica de programação",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "pensamento-f3",
        "title": "Dados e estado",
        "summary": "Variáveis, tipos, listas e objetos: como um programa guarda e muda informação ao longo do tempo.",
        "status": "pronto",
        "lessons": [
          {
            "id": "pensamento-listas-indices",
            "title": "Listas e índices",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Uma lista guarda vários valores em ordem, e cada um é acessado pela sua posição (índice), que começa em 0.",
            "stepCount": 8
          },
          {
            "id": "pensamento-dicionarios-objetos",
            "title": "Dicionários e objetos (chave-valor)",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Objetos guardam dados com nome: cada valor fica atrás de uma chave, como num cadastro.",
            "stepCount": 8
          },
          {
            "id": "pensamento-estado-mutacao",
            "title": "Estado e mutação: por que programas lembram",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Estado é o que o programa guarda agora; mutação é mudar esse estado, e listas copiadas podem surpreender.",
            "stepCount": 8
          },
          {
            "id": "pensamento-teste-de-mesa",
            "title": "Teste de mesa: executando o código de cabeça",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Uma tabela com as variáveis e os valores a cada passo revela o que o código realmente faz.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: dados e estado",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "pensamento-f4",
        "title": "Como programas conversam (tipos de comunicação)",
        "summary": "Funções, chamadas, requisições, eventos e mensagens: as formas de um programa falar com outro.",
        "status": "pronto",
        "lessons": [
          {
            "id": "pensamento-sincrona-assincrona",
            "title": "Comunicação síncrona e assíncrona",
            "minutes": 9,
            "level": "Iniciante",
            "summary": "Ligação telefônica ou mensagem de WhatsApp: esperar a resposta ou seguir em frente e ser avisado depois.",
            "stepCount": 8
          },
          {
            "id": "pensamento-cliente-servidor",
            "title": "Cliente e servidor: requisição e resposta",
            "minutes": 11,
            "level": "Iniciante",
            "summary": "O cliente pede, o servidor responde; HTTP define os verbos e os códigos de status dessa conversa.",
            "stepCount": 8
          },
          {
            "id": "pensamento-apis-contratos",
            "title": "APIs e contratos: JSON, entradas e saídas",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "API é a porta de entrada de um sistema; o contrato diz exatamente o que enviar e o que esperar de volta.",
            "stepCount": 8
          },
          {
            "id": "pensamento-eventos-filas",
            "title": "Eventos, filas e mensagens",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Pub/sub, filas e webhooks: em vez de perguntar o tempo todo, um sistema avisa os outros quando algo acontece.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: como programas conversam",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      }
    ],
    "mission": {
      "id": "pensamento-missao",
      "title": "Missão com IA: racha da conta",
      "summary": "Especifique, peça à IA, confira e explique uma função que divide a conta do bar em centavos — com taxa, aniversariante e centavos que sobram.",
      "minutes": 40,
      "kind": "code",
      "passPercent": 70,
      "weights": {
        "plan": 15,
        "result": 35,
        "review": 25,
        "curve": 15,
        "teach": 10
      }
    }
  },
  {
    "id": "algoritmos",
    "title": "Algoritmos e Estruturas de Dados",
    "tagline": "Escolha a estrutura certa e meça o custo de cada solução.",
    "color": "violet",
    "icon": "binary",
    "level": "base",
    "phases": [
      {
        "id": "algoritmos-f1",
        "title": "Fundamentos (Big-O, memória, recursão)",
        "summary": "Como medir o custo de um algoritmo, como a memória funciona e como pensar de forma recursiva.",
        "status": "pronto",
        "lessons": [
          {
            "id": "algoritmos-big-o",
            "title": "Notação Big-O: contando passos",
            "minutes": 12,
            "level": "Iniciante",
            "summary": "Medir um algoritmo contando passos em função do tamanho da entrada, não segundos.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-memoria-referencias",
            "title": "Memória e referências",
            "minutes": 11,
            "level": "Iniciante",
            "summary": "Variáveis simples guardam valores; arrays e objetos guardam referências para um lugar na memória.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-recursao-pilha",
            "title": "Recursão e a pilha de chamadas",
            "minutes": 13,
            "level": "Intermediário",
            "summary": "Uma função que se chama com um problema menor, até chegar a um caso que ela resolve direto.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: fundamentos de algoritmos",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "algoritmos-f2",
        "title": "Estruturas lineares",
        "summary": "Arrays, listas encadeadas, pilhas, filas e tabelas hash: como cada uma guarda os dados e quanto custa usá-la.",
        "status": "pronto",
        "lessons": [
          {
            "id": "algoritmos-arrays-dois-ponteiros",
            "title": "Arrays e a técnica dos dois ponteiros",
            "minutes": 12,
            "level": "Iniciante",
            "summary": "Como o array vive na memória, o custo de inserir no meio e como dois índices resolvem problemas em uma só passada.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-listas-encadeadas",
            "title": "Listas encadeadas",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Nós ligados por referências: inserir e remover viram trocas de ponteiro, mas acessar por posição exige caminhar.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-pilhas-filas",
            "title": "Pilhas e filas",
            "minutes": 11,
            "level": "Iniciante",
            "summary": "Duas estruturas simples que só mexem nas pontas: a pilha (último a entrar, primeiro a sair) e a fila (primeiro a entrar, primeiro a sair).",
            "stepCount": 8
          },
          {
            "id": "algoritmos-tabelas-hash",
            "title": "Tabelas hash",
            "minutes": 13,
            "level": "Intermediário",
            "summary": "Uma função transforma a chave num índice de array, e a busca por nome vira, em média, um único passo.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: estruturas lineares",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "algoritmos-f3",
        "title": "Árvores e grafos",
        "summary": "Estruturas hierárquicas e em rede: árvores de busca, heaps para prioridades e a exploração de grafos em largura e profundidade.",
        "status": "pronto",
        "lessons": [
          {
            "id": "algoritmos-arvores-busca-binaria",
            "title": "Árvores binárias de busca",
            "minutes": 13,
            "level": "Intermediário",
            "summary": "Uma árvore em que tudo à esquerda é menor e tudo à direita é maior, permitindo buscar e inserir cortando metade dos caminhos.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-heaps-prioridade",
            "title": "Heaps e fila de prioridade",
            "minutes": 13,
            "level": "Intermediário",
            "summary": "Uma árvore guardada num array que entrega sempre o menor (ou maior) elemento e se reorganiza em O(log n).",
            "stepCount": 8
          },
          {
            "id": "algoritmos-grafos-bfs-dfs",
            "title": "Grafos: busca em largura e em profundidade",
            "minutes": 14,
            "level": "Intermediário",
            "summary": "Redes de nós e conexões, e duas formas de percorrê-las: por camadas (BFS, com fila) ou mergulhando (DFS, com pilha ou recursão).",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: árvores e grafos",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "algoritmos-f4",
        "title": "Técnicas (busca, ordenação, gulosos, PD)",
        "summary": "As grandes técnicas para resolver problemas: busca binária, ordenação, estratégias gulosas e programação dinâmica.",
        "status": "pronto",
        "lessons": [
          {
            "id": "algoritmos-busca-binaria",
            "title": "Busca binária",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Em dados ordenados, descartar metade das possibilidades a cada comparação.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-ordenacao",
            "title": "Ordenação: do bubble ao merge sort",
            "minutes": 14,
            "level": "Intermediário",
            "summary": "Um algoritmo simples e lento (bubble sort, O(n²)) contra um que divide e conquista (merge sort, O(n log n)).",
            "stepCount": 8
          },
          {
            "id": "algoritmos-gulosos",
            "title": "Algoritmos gulosos",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Escolher sempre a melhor opção do momento: rápido e simples, mas só correto quando dá para provar.",
            "stepCount": 7
          },
          {
            "id": "algoritmos-programacao-dinamica",
            "title": "Programação dinâmica",
            "minutes": 14,
            "level": "Avançado",
            "summary": "Guardar os resultados de subproblemas repetidos para nunca calcular o mesmo trabalho duas vezes.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: técnicas de algoritmos",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "algoritmos-f5",
        "title": "Padrões em arrays e strings",
        "summary": "Janela deslizante, somas de prefixo, contagem de frequência em strings e intervalos: padrões que transformam O(n²) em O(n).",
        "status": "pronto",
        "lessons": [
          {
            "id": "algoritmos-janela-deslizante",
            "title": "Janela deslizante",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Reaproveitar a soma da janela anterior em vez de recalcular tudo: de O(n·k) para O(n).",
            "stepCount": 7
          },
          {
            "id": "algoritmos-somas-prefixo",
            "title": "Somas de prefixo",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Pré-calcular somas acumuladas para responder \"quanto vale o trecho i..j?\" em O(1).",
            "stepCount": 7
          },
          {
            "id": "algoritmos-strings-frequencia",
            "title": "Strings: frequência, anagramas e palíndromos",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Contar letras com um mapa e usar dois ponteiros para resolver problemas clássicos de texto.",
            "stepCount": 7
          },
          {
            "id": "algoritmos-intervalos",
            "title": "Intervalos: ordenar e mesclar",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Ordenar pelo início transforma uma bagunça de sobreposições em uma varredura simples.",
            "stepCount": 7
          }
        ],
        "challenge": {
          "title": "Desafio: padrões em arrays e strings",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "algoritmos-f6",
        "title": "Estruturas avançadas",
        "summary": "Quatro ferramentas que aparecem em problemas reais e entrevistas: travessias de árvore, tries, união-busca e pilha monotônica.",
        "status": "pronto",
        "lessons": [
          {
            "id": "algoritmos-travessias-arvore",
            "title": "Travessias de árvore",
            "minutes": 13,
            "level": "Intermediário",
            "summary": "Pré-ordem, em-ordem, pós-ordem e por nível: quatro jeitos de visitar todos os nós.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-trie",
            "title": "Tries (árvores de prefixo)",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Uma árvore em que cada caminho soletra uma palavra, ideal para autocompletar e busca por prefixo.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-union-find",
            "title": "Union-Find (conjuntos disjuntos)",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Agrupar elementos e perguntar \"estão no mesmo grupo?\" em tempo quase constante.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-pilha-monotonica",
            "title": "Pilha monotônica",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Uma pilha que mantém valores em ordem para achar o próximo maior (ou menor) em O(n).",
            "stepCount": 7
          }
        ],
        "challenge": {
          "title": "Desafio: estruturas avançadas",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "algoritmos-f7",
        "title": "Grafos avançados",
        "summary": "Ordenação topológica, caminho mínimo com Dijkstra, árvore geradora mínima com Kruskal, componentes conexos e detecção de ciclos.",
        "status": "pronto",
        "lessons": [
          {
            "id": "algoritmos-ordenacao-topologica",
            "title": "Ordenação topológica",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Ordenar tarefas que dependem umas das outras, sempre fazendo antes o que é pré-requisito.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-dijkstra",
            "title": "Caminho mínimo com Dijkstra",
            "minutes": 14,
            "level": "Avançado",
            "summary": "Achar o caminho mais barato quando as arestas têm pesos não negativos: sempre expandir o nó mais próximo.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-kruskal",
            "title": "Árvore geradora mínima (Kruskal)",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Conectar todos os nós com o menor custo total, escolhendo arestas baratas que não formem ciclo.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-ciclos-componentes",
            "title": "Ciclos e componentes conexos",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Contar blocos desconexos e descobrir se um grafo tem ciclo, em grafos com e sem direção.",
            "stepCount": 7
          }
        ],
        "challenge": {
          "title": "Desafio: grafos avançados",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "algoritmos-f8",
        "title": "Técnicas avançadas",
        "summary": "Backtracking, programação dinâmica em duas dimensões, manipulação de bits e um método para atacar problemas difíceis.",
        "status": "pronto",
        "lessons": [
          {
            "id": "algoritmos-backtracking",
            "title": "Backtracking",
            "minutes": 14,
            "level": "Avançado",
            "summary": "Explorar todas as possibilidades por tentativa e desfazer, podando os caminhos sem saída.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-pd-2d",
            "title": "Programação dinâmica em duas dimensões",
            "minutes": 15,
            "level": "Avançado",
            "summary": "Tabelas com duas variáveis de estado: a mochila 0/1 e a maior subsequência comum.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-bits",
            "title": "Manipulação de bits",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Operar direto nos bits de um número: máscaras, deslocamentos e truques do XOR.",
            "stepCount": 8
          },
          {
            "id": "algoritmos-atacar-problemas",
            "title": "Como atacar um problema difícil",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Um método em seis passos: entender, força bruta, gargalo, padrão, otimizar e testar.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: técnicas avançadas",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      }
    ],
    "mission": {
      "id": "algoritmos-missao",
      "title": "Missão com IA: escalonador de tarefas",
      "summary": "Escolha a estrutura certa, peça à IA um escalonador de tarefas por prioridade e confira se ele aguenta dezenas de milhares de tarefas.",
      "minutes": 45,
      "kind": "code",
      "passPercent": 70,
      "weights": {
        "plan": 15,
        "result": 35,
        "review": 25,
        "curve": 15,
        "teach": 10
      }
    }
  },
  {
    "id": "system-design",
    "title": "System Design",
    "tagline": "Desenhe sistemas que aguentam milhões de pessoas sem cair.",
    "color": "orange",
    "icon": "network",
    "level": "base",
    "phases": [
      {
        "id": "system-design-f1",
        "title": "Fundamentos",
        "summary": "Cliente e servidor, requisições, latência, throughput e como desenhar o primeiro sistema.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sd-caminho-da-requisicao",
            "title": "Como uma requisição viaja",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Do clique até a página na tela: DNS, conexão, servidor, banco e resposta, cada etapa com seu custo.",
            "stepCount": 8
          },
          {
            "id": "sd-latencia-e-vazao",
            "title": "Latência e vazão",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "As duas métricas centrais de desempenho, por que a média engana e o que a Lei de Little diz sobre filas.",
            "stepCount": 7
          },
          {
            "id": "sd-contas-de-guardanapo",
            "title": "Contas de guardanapo",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Estimar QPS, armazenamento e banda com aritmética simples antes de desenhar a arquitetura.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: fundamentos de System Design",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "system-design-f2",
        "title": "Escala",
        "summary": "Escala vertical e horizontal, balanceadores de carga, cache e CDN.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sd-escala-vertical-horizontal",
            "title": "Escala vertical vs horizontal",
            "minutes": 9,
            "level": "Iniciante",
            "summary": "Duas formas de crescer: uma máquina maior ou mais máquinas. Quando cada uma faz sentido.",
            "stepCount": 7
          },
          {
            "id": "sd-balanceamento-de-carga",
            "title": "Balanceamento de carga",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Como o balanceador reparte requisições, escolhe o servidor e tira do ar quem está doente.",
            "stepCount": 8
          },
          {
            "id": "sd-servicos-sem-estado",
            "title": "Serviços sem estado",
            "minutes": 9,
            "level": "Intermediário",
            "summary": "Por que servidores que não guardam sessão local são fáceis de multiplicar e substituir.",
            "stepCount": 8
          },
          {
            "id": "sd-cache-e-cdn",
            "title": "Cache e CDN",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Guardar respostas prontas perto de quem pede: cache-aside, hit ratio, invalidação, stampede e CDN.",
            "stepCount": 9
          }
        ],
        "challenge": {
          "title": "Desafio: escalar sem quebrar",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "system-design-f3",
        "title": "Dados",
        "summary": "Bancos relacionais e NoSQL, índices, replicação, particionamento e consistência.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sd-sql-vs-nosql",
            "title": "SQL vs NoSQL",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Dois grandes jeitos de guardar dados, o que cada um garante e como escolher pelo padrão de acesso.",
            "stepCount": 8
          },
          {
            "id": "sd-indices",
            "title": "Índices",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Como um índice transforma uma busca de segundos em milissegundos e quanto isso custa.",
            "stepCount": 8
          },
          {
            "id": "sd-replicacao",
            "title": "Replicação",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Manter cópias do banco para aguentar mais leituras e sobreviver a falhas, e o preço do atraso entre cópias.",
            "stepCount": 8
          },
          {
            "id": "sd-sharding-hashing-consistente",
            "title": "Sharding e hashing consistente",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Dividir os dados entre máquinas para escalar escrita e como crescer o cluster sem embaralhar tudo.",
            "stepCount": 8
          },
          {
            "id": "sd-cap-consistencia",
            "title": "CAP e consistência",
            "minutes": 11,
            "level": "Avançado",
            "summary": "O que acontece quando a rede entre cópias falha: escolher entre consistência e disponibilidade.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: dados em escala",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "system-design-f4",
        "title": "Comunicação e confiabilidade",
        "summary": "APIs, filas, mensageria, retries, idempotência e tolerância a falhas.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sd-rest-rpc-graphql",
            "title": "REST, RPC e GraphQL",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Três jeitos de dois sistemas conversarem, o que cada um facilita e quando escolher qual.",
            "stepCount": 8
          },
          {
            "id": "sd-filas-pubsub",
            "title": "Filas de mensagens e pub/sub",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Desacoplar quem pede de quem faz: filas absorvem picos e pub/sub avisa vários interessados.",
            "stepCount": 8
          },
          {
            "id": "sd-limitacao-de-taxa",
            "title": "Limitação de taxa",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Proteger a API de abuso e de rajadas com token bucket, janelas e um contador compartilhado.",
            "stepCount": 8
          },
          {
            "id": "sd-redundancia-failover",
            "title": "Redundância e failover",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Medir disponibilidade em \"noves\", eliminar pontos únicos de falha e entender o tempo real de um failover.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: comunicação e confiabilidade",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "system-design-f5",
        "title": "Consistência e transações",
        "summary": "Isolamento de transações, consenso, IDs únicos em escala e sagas para operações que cruzam serviços.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sd-transacoes-isolamento",
            "title": "Transações e níveis de isolamento",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "O que acontece quando duas transações rodam ao mesmo tempo e como o banco te protege (ou não).",
            "stepCount": 8
          },
          {
            "id": "sd-consenso-lider",
            "title": "Consenso e eleição de líder",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Como um grupo de máquinas concorda em quem manda e no que foi gravado, mesmo com falhas.",
            "stepCount": 8
          },
          {
            "id": "sd-ids-unicos",
            "title": "IDs únicos em escala",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Como gerar identificadores que não colidem quando muitas máquinas criam registros ao mesmo tempo.",
            "stepCount": 8
          },
          {
            "id": "sd-sagas-transacoes-distribuidas",
            "title": "Sagas e transações distribuídas",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como manter coerente uma operação que passa por vários serviços, cada um com seu banco.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: consistência e transações",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "system-design-f6",
        "title": "Arquitetura de serviços",
        "summary": "Monolito ou microsserviços, descoberta e gateway, lote e fluxo, tempo real e observabilidade.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sd-monolito-microsservicos",
            "title": "Monolito vs microsserviços",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Quando um único aplicativo basta, quando dividir em serviços e o meio-termo do monolito modular.",
            "stepCount": 7
          },
          {
            "id": "sd-descoberta-gateway",
            "title": "Descoberta de serviços e API gateway",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Como serviços se acham quando as máquinas mudam toda hora e como expor tudo por uma porta de entrada.",
            "stepCount": 7
          },
          {
            "id": "sd-lote-e-fluxo",
            "title": "Processamento em lote e em fluxo",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Processar dados parados em grandes blocos ou eventos assim que chegam, e o que muda no desenho.",
            "stepCount": 7
          },
          {
            "id": "sd-tempo-real",
            "title": "Atualizações em tempo real",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Polling, long polling, SSE e WebSocket: como o servidor avisa o navegador e quanto cada um custa.",
            "stepCount": 8
          },
          {
            "id": "sd-observabilidade",
            "title": "Observabilidade em arquitetura distribuída",
            "minutes": 10,
            "level": "Avançado",
            "summary": "O que instrumentar ao desenhar o sistema para conseguir responder \"por que está lento?\" depois.",
            "stepCount": 7
          }
        ],
        "challenge": {
          "title": "Desafio: arquitetura de serviços",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "system-design-f7",
        "title": "Segurança e entrega",
        "summary": "Quem é você (autenticação), o que pode fazer (autorização), como proteger dados e segredos, como testar com confiança e como entregar mudanças sem derrubar o sistema.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sd-autenticacao",
            "title": "Autenticação",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Como provar quem é o usuário: senhas guardadas com hash e sal, sessão ou token, segundo fator e login social.",
            "stepCount": 9
          },
          {
            "id": "sd-autorizacao",
            "title": "Autorização",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Decidir o que cada usuário pode fazer: papéis, atributos, menor privilégio e a falha clássica do acesso a recurso alheio.",
            "stepCount": 9
          },
          {
            "id": "sd-criptografia-segredos",
            "title": "Criptografia e segredos",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Proteger dados no caminho (TLS), no disco (em repouso) e as chaves e senhas do próprio sistema, inclusive trocando-as sem parar nada.",
            "stepCount": 8
          },
          {
            "id": "sd-estrategia-de-testes",
            "title": "Estratégia de testes",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Que tipos de teste escrever, em que proporção, como garantir que serviços se entendem e como saber o limite do sistema sob carga.",
            "stepCount": 9
          },
          {
            "id": "sd-ci-cd-deploys",
            "title": "CI/CD e deploys",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Do commit à produção com automação, estratégias de deploy (blue-green e canário), rollback e mudanças de banco sem parar o sistema.",
            "stepCount": 9
          }
        ],
        "challenge": {
          "title": "Desafio: seguro e entregue",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "system-design-f8",
        "title": "Sistemas completos",
        "summary": "Reúna tudo numa entrevista de design: requisitos, números, desenho inicial, gargalo e evolução, aplicados a um encurtador de URLs, um feed, um chat e uma fila de pagamentos.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sd-do-requisito-ao-desenho",
            "title": "Do requisito ao desenho: HLD e LLD",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Um roteiro para atacar qualquer problema de design: perguntar, estimar, desenhar o macro, achar o gargalo e detalhar.",
            "stepCount": 9
          },
          {
            "id": "sd-projete-encurtador-url",
            "title": "Projete um encurtador de URLs",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Estudo de caso completo: transformar links longos em curtos e redirecionar milhões de vezes por dia.",
            "stepCount": 9
          },
          {
            "id": "sd-projete-feed-noticias",
            "title": "Projete um feed de notícias",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Estudo de caso: montar a linha do tempo de quem você segue, comparando fan-out na leitura e na escrita e o problema da celebridade.",
            "stepCount": 9
          },
          {
            "id": "sd-projete-chat",
            "title": "Projete um sistema de chat",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Estudo de caso: mensagens em tempo real com conexões persistentes, entrega confiável, ordem e histórico.",
            "stepCount": 9
          },
          {
            "id": "sd-projete-fila-pagamentos",
            "title": "Projete uma fila de pagamentos confiável",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Estudo de caso: cobrar sem duplicar nem perder, com idempotência, fila, estados e conciliação.",
            "stepCount": 9
          }
        ],
        "challenge": {
          "title": "Desafio: sistemas completos",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      }
    ],
    "mission": {
      "id": "system-design-missao",
      "title": "Missão com IA: rastreamento de entregas ao vivo",
      "summary": "Dimensione com a IA o rastreamento ao vivo de um app de entregas — escritas, leituras, armazenamento e servidores — e ache os erros de estimativa dela.",
      "minutes": 45,
      "kind": "design",
      "passPercent": 70,
      "weights": {
        "plan": 15,
        "result": 35,
        "review": 25,
        "curve": 15,
        "teach": 10
      }
    }
  },
  {
    "id": "solucao-problemas",
    "title": "Solução de Problemas",
    "tagline": "Investigue, meça e resolva problemas reais de produção com método.",
    "color": "coral",
    "icon": "wrench",
    "level": "base",
    "phases": [
      {
        "id": "solucao-problemas-f1",
        "title": "Debug",
        "summary": "Um método para encontrar bugs: reproduzir, isolar, levantar hipóteses e confirmar.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sp-metodo-debug",
            "title": "O método: reproduzir, isolar, testar",
            "minutes": 11,
            "level": "Iniciante",
            "summary": "Como sair do \"falha só às vezes\" para uma causa confirmada, sem chute.",
            "stepCount": 8
          },
          {
            "id": "sp-stack-traces",
            "title": "Lendo mensagens de erro e stack traces",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Extrair do stack trace o que falhou, onde falhou e quem trouxe o dado ruim.",
            "stepCount": 7
          },
          {
            "id": "sp-busca-binaria-debug",
            "title": "Dividir para conquistar: busca binária no problema",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Descartar metade das possibilidades a cada teste, com git bisect ou comentando metade do código.",
            "stepCount": 8
          },
          {
            "id": "sp-bugs-classicos",
            "title": "Bugs clássicos de todo sistema",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Off-by-one, nulo, estado compartilhado e condição de corrida: o que cada um parece e onde procurar.",
            "stepCount": 7
          }
        ],
        "challenge": {
          "title": "Desafio: encontrar o bug",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "solucao-problemas-f2",
        "title": "Logs, métricas e observabilidade",
        "summary": "Logs estruturados, métricas, traces e alertas para enxergar o que o sistema está fazendo.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sp-logs-que-ajudam",
            "title": "Logs que ajudam de verdade",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Níveis, logs estruturados e correlation id para achar um pedido no meio de milhões de linhas.",
            "stepCount": 7
          },
          {
            "id": "sp-metricas-percentis",
            "title": "Métricas: contadores, taxas e percentis",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Por que a média esconde os usuários que sofrem, e como p50, p95 e p99 contam a história inteira.",
            "stepCount": 7
          },
          {
            "id": "sp-traces-distribuidos",
            "title": "Traces distribuídos: onde o tempo foi gasto",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Ler um waterfall de spans para achar o serviço (e a chamada) que domina a latência.",
            "stepCount": 7
          },
          {
            "id": "sp-alertas-slo",
            "title": "Alertas, SLI/SLO e orçamento de erro",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Alertar pelo que o usuário sente, definir metas realistas e gastar o orçamento de erro com consciência.",
            "stepCount": 7
          }
        ],
        "challenge": {
          "title": "Desafio: enxergar o sistema",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "solucao-problemas-f3",
        "title": "Performance e paginação",
        "summary": "Medir antes de otimizar, achar gargalos e paginar dados grandes sem derrubar o banco.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sp-medir-antes",
            "title": "Meça antes de otimizar",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Profiling e trace para achar o gargalo de verdade antes de mexer no código.",
            "stepCount": 8
          },
          {
            "id": "sp-consultas-lentas",
            "title": "Consultas lentas: N+1 e índices",
            "minutes": 12,
            "level": "Intermediário",
            "summary": "Descobrir por que uma tela dispara 101 consultas e como um índice troca varredura por busca direta.",
            "stepCount": 9
          },
          {
            "id": "sp-paginacao",
            "title": "Paginação: offset versus cursor",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Por que \"página 500\" é lenta com OFFSET e como a paginação por cursor mantém o custo constante.",
            "stepCount": 8
          },
          {
            "id": "sp-cache",
            "title": "Cache: quando ajuda e quando atrapalha",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Guardar respostas para ganhar velocidade sem servir preço velho nem derrubar o banco.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: acelerar sem quebrar",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "solucao-problemas-f4",
        "title": "Resiliência",
        "summary": "Timeouts, retries com backoff, circuit breakers e degradação graciosa.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sp-timeouts",
            "title": "Tudo falha: timeouts",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Por que esperar para sempre derruba sistemas inteiros, e como um timeout contém o estrago.",
            "stepCount": 8
          },
          {
            "id": "sp-retry-backoff",
            "title": "Retentativas: backoff e jitter",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Tentar de novo resolve falhas passageiras, mas sem cuidado multiplica o tráfego e derruba o que estava se recuperando.",
            "stepCount": 8
          },
          {
            "id": "sp-circuit-breaker",
            "title": "Circuit breaker e degradação graciosa",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Parar de chamar quem está doente e oferecer um plano B, em vez de fazer o cliente esperar para ver um erro.",
            "stepCount": 8
          },
          {
            "id": "sp-idempotencia",
            "title": "Idempotência: repetir sem duplicar",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Por que retry em pagamento pode cobrar duas vezes e como a chave de idempotência garante um único efeito.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: resiliência",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      },
      {
        "id": "solucao-problemas-f5",
        "title": "Planejamento de carga",
        "summary": "Estimar usuários, requisições por segundo e capacidade antes que o tráfego chegue.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sp-estimar-capacidade",
            "title": "Estimando capacidade: de usuários a servidores",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Transformar \"esperamos 200 mil usuários\" em requisições por segundo, pico, folga e número de servidores.",
            "stepCount": 8
          },
          {
            "id": "sp-teste-de-carga",
            "title": "Teste de carga: achando o ponto de quebra",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Descobrir, antes dos clientes, quanto o sistema aguenta, como ele quebra e se resiste por horas.",
            "stepCount": 8
          },
          {
            "id": "sp-filas-backpressure",
            "title": "Filas e backpressure",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "O que acontece quando chega mais do que o sistema processa, e como empurrar a pressão de volta.",
            "stepCount": 8
          },
          {
            "id": "sp-autoscaling-limites",
            "title": "Autoscaling e limites: o banco como gargalo",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Aumentar servidores é fácil. O difícil é o recurso compartilhado que todos eles usam: o banco de dados.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: planejamento de carga",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric"
          ]
        }
      },
      {
        "id": "solucao-problemas-f6",
        "title": "Incidentes",
        "summary": "Como agir quando tudo cai: triagem, comunicação, mitigação e post-mortem sem culpados.",
        "status": "pronto",
        "lessons": [
          {
            "id": "sp-resposta-incidente",
            "title": "Resposta a incidentes: mitigar primeiro",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Quando o sistema cai, o primeiro objetivo é parar o prejuízo (rollback, flag, failover), não achar o culpado nem a causa.",
            "stepCount": 8
          },
          {
            "id": "sp-postmortem-sem-culpa",
            "title": "Postmortem sem culpa",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Transformar um incidente em aprendizado: linha do tempo, causa raiz, cinco porquês e ações com dono e prazo.",
            "stepCount": 8
          },
          {
            "id": "sp-prevencao-deploy",
            "title": "Prevenção: canary, flags e runbooks",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Diminuir o raio de impacto de uma mudança ruim e ter o roteiro pronto para quando ela acontecer.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: incidentes",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "output",
            "order",
            "numeric",
            "bugline"
          ]
        }
      }
    ],
    "mission": {
      "id": "solucao-problemas-missao",
      "title": "Missão com IA: plantão nos logs",
      "summary": "Analise logs reais de um incidente (fora de ordem, com lixo e retries em tempestade), ache a rota mais lenta e o minuto do pico, e confira o código da IA.",
      "minutes": 45,
      "kind": "code",
      "passPercent": 70,
      "weights": {
        "plan": 15,
        "result": 35,
        "review": 25,
        "curve": 15,
        "teach": 10
      }
    }
  },
  {
    "id": "arquitetura",
    "title": "Arquitetura e Decisão",
    "tagline": "Decida com trade-offs explícitos, desenhe limites que aguentam mudança e evolua sistemas reais sem parar o negócio.",
    "color": "blue",
    "icon": "drafting-compass",
    "level": "staff",
    "phases": [
      {
        "id": "arquitetura-f1",
        "title": "Trade-offs e decisões registradas (ADR)",
        "summary": "Toda decisão de arquitetura troca uma coisa por outra: aprenda a explicitar o trade-off e a registrá-lo num ADR que o time entende anos depois.",
        "status": "pronto",
        "lessons": [
          {
            "id": "arq-toda-decisao-e-troca",
            "title": "Toda decisão é uma troca",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Arquitetura é escolher quais qualidades você compra e de quais abre mão; uma matriz com pesos expõe a troca em vez de escondê-la.",
            "stepCount": 8
          },
          {
            "id": "arq-escrevendo-um-adr",
            "title": "Escrevendo um ADR",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Um registro de decisão de arquitetura curto, com contexto, opções, decisão e consequências, evita que o time repita a mesma discussão a cada seis meses.",
            "stepCount": 7
          },
          {
            "id": "arq-reversivel-ou-irreversivel",
            "title": "Portas de mão única e de mão dupla",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Gaste tempo proporcional ao custo de desfazer: decida rápido o que é reversível e devagar o que é irreversível, sem esquecer que esperar também custa.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: decidir com trade-offs explícitos",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "numeric",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "arquitetura-f2",
        "title": "Limites e modularidade (DDD, acoplamento)",
        "summary": "Onde cortar um sistema: contextos delimitados, coesão, acoplamento e como medir se um módulo está no lugar certo.",
        "status": "pronto",
        "lessons": [
          {
            "id": "arq-acoplamento-e-coesao",
            "title": "Acoplamento e coesão na prática",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Bons limites juntam o que muda junto e separam o que muda por razões diferentes; dá para medir isso olhando o histórico de mudanças.",
            "stepCount": 8
          },
          {
            "id": "arq-dominios-e-contextos",
            "title": "Domínios e contextos delimitados",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Uma mesma palavra significa coisas diferentes em áreas diferentes do negócio; cada contexto delimitado tem sua linguagem e seu modelo, ligados por contratos.",
            "stepCount": 8
          },
          {
            "id": "arq-lei-de-conway",
            "title": "Lei de Conway: times e serviços",
            "minutes": 11,
            "level": "Avançado",
            "summary": "A estrutura do software acaba espelhando a estrutura de comunicação da organização; desenhe times e arquitetura juntos.",
            "stepCount": 7
          }
        ],
        "challenge": {
          "title": "Desafio: limites, contextos e times",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "numeric",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "arquitetura-f3",
        "title": "Evoluindo sistemas legados (estrangulamento, migrações, dívida técnica)",
        "summary": "Trocar o motor com o avião voando: padrão estrangulador, migrações de dados seguras e dívida técnica tratada como investimento.",
        "status": "pronto",
        "lessons": [
          {
            "id": "arq-estrangulador-e-migracao",
            "title": "Padrão estrangulador e migrações incrementais",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Substitua um sistema legado por partes, atrás de uma fachada, com os dois rodando juntos até o antigo poder ser desligado.",
            "stepCount": 8
          },
          {
            "id": "arq-divida-como-portfolio",
            "title": "Dívida técnica como portfólio",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Trate a dívida como um portfólio com juros: priorize pelo custo de manter, não pela irritação, e fale com o negócio em prazo, risco e dinheiro.",
            "stepCount": 8
          },
          {
            "id": "arq-reescrever-ou-refatorar",
            "title": "Reescrever ou refatorar",
            "minutes": 12,
            "level": "Avançado",
            "summary": "A grande reescrita promete recomeçar limpo, mas esconde riscos sérios; quase sempre é melhor evoluir por partes, reescrevendo só onde há razão forte.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: evoluir sem parar o negócio",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "numeric",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "arquitetura-f4",
        "title": "Plataforma, comprar ou construir, e custo",
        "summary": "Quando construir, comprar ou adotar open source; plataformas internas que o time usa de verdade; custo total como critério de arquitetura.",
        "status": "pronto",
        "lessons": [
          {
            "id": "arq-comprar-construir-adotar",
            "title": "Comprar, construir ou adotar open source",
            "minutes": 13,
            "level": "Avançado",
            "summary": "Construa o que diferencia o negócio, compre o que é commodity e compare as opções pelo custo total de três anos, incluindo o custo de sair.",
            "stepCount": 8
          },
          {
            "id": "arq-plataformas-internas",
            "title": "Plataformas internas e caminho pavimentado",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Uma plataforma interna é um produto cujos clientes são os times de engenharia: o caminho pavimentado torna o jeito certo o jeito mais fácil.",
            "stepCount": 7
          },
          {
            "id": "arq-custo-como-requisito",
            "title": "Custo como requisito de arquitetura",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Trate o custo como um atributo de qualidade, medido por unidade de negócio (por requisição, por pedido), e inclua-o nas decisões desde o desenho.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: construir, comprar e pagar a conta",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "numeric",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "arquitetura-f5",
        "title": "Lendo sistemas reais (papers e postmortems clássicos)",
        "summary": "Como ler um paper de sistemas ou um postmortem público e extrair as decisões, as premissas e o que deu errado.",
        "status": "pronto",
        "lessons": [
          {
            "id": "arq-licoes-de-sistemas-classicos",
            "title": "Lições de sistemas clássicos",
            "minutes": 14,
            "level": "Avançado",
            "summary": "Três sistemas famosos (chave-valor altamente disponível, log distribuído e lote em massa) ensinam a ler premissas, decisões e o que cada um sacrifica.",
            "stepCount": 8
          },
          {
            "id": "arq-lendo-postmortems",
            "title": "Como ler um postmortem público",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Postmortems públicos são aulas gratuitas de arquitetura: leia a cadeia de fatores, as premissas quebradas e transforme-os em perguntas sobre o seu sistema.",
            "stepCount": 8
          },
          {
            "id": "arq-revisao-de-arquitetura",
            "title": "Revisão de arquitetura: como conduzir",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Uma boa revisão reduz risco e aumenta clareza: prepare-se, faça as perguntas certas por categoria e termine com decisões, riscos aceitos e donos.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: ler e revisar sistemas reais",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "numeric",
            "aberta",
            "cenario"
          ]
        }
      }
    ],
    "mission": {
      "id": "arquitetura-missao",
      "title": "Missão com IA: ADR de uma loja que cresceu",
      "summary": "Use a IA para comparar três caminhos arquiteturais com os números do seu caso, ache os erros de custo e de trade-off dela e registre a decisão.",
      "minutes": 45,
      "kind": "design",
      "passPercent": 70,
      "weights": {
        "plan": 15,
        "result": 35,
        "review": 25,
        "curve": 15,
        "teach": 10
      }
    }
  },
  {
    "id": "lideranca",
    "title": "Liderança Técnica",
    "tagline": "Multiplique o impacto do time: escreva para decidir, defina direção técnica e influencie sem depender de cargo.",
    "color": "rose",
    "icon": "megaphone",
    "level": "staff",
    "phases": [
      {
        "id": "lideranca-f1",
        "title": "Escrita técnica (design docs e RFCs)",
        "summary": "Escrever para pensar e para decidir: estrutura de um design doc, RFCs que recebem boas críticas e como conduzir a revisão.",
        "status": "pronto",
        "lessons": [
          {
            "id": "lid-design-doc-lido",
            "title": "Design doc que é lido",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Problema, objetivos e não-objetivos, alternativas e riscos: a estrutura que faz um design doc ser lido, criticado e usado.",
            "stepCount": 8
          },
          {
            "id": "lid-rfc-comentarios",
            "title": "RFCs e como colher comentários sem travar",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como conduzir um RFC com decisor, prazo e perguntas dirigidas, triando comentários para decidir sem virar bate-papo infinito.",
            "stepCount": 8
          },
          {
            "id": "lid-escrever-executivos",
            "title": "Escrever para executivos",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Conclusão primeiro, uma página, números e um pedido claro: como transformar uma explicação técnica em uma decisão de diretoria.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: escrever para decidir",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "order",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "lideranca-f2",
        "title": "Estratégia técnica e visão",
        "summary": "Do diagnóstico às apostas: como montar uma estratégia técnica com começo, meio e fim, e uma visão que o time consegue seguir.",
        "status": "pronto",
        "lessons": [
          {
            "id": "lid-estrategia-esqueleto",
            "title": "Diagnóstico, política, ações",
            "minutes": 12,
            "level": "Avançado",
            "summary": "O esqueleto de uma estratégia técnica: entender o que de fato trava, escolher o que fazer e o que não fazer, e agir de forma coerente.",
            "stepCount": 8
          },
          {
            "id": "lid-tecnologia-negocio",
            "title": "Ligando tecnologia a resultado de negócio",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como traduzir uma iniciativa técnica em capacidade, métrica de produto e dinheiro, e incluir o custo de não fazer.",
            "stepCount": 8
          },
          {
            "id": "lid-roadmap-apostas",
            "title": "Roadmap técnico e apostas de longo prazo",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como montar um roadmap por horizontes, declarar apostas com sinal de erro e mudar de rumo sem perder a confiança.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: estratégia e visão",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "order",
            "numeric",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "lideranca-f3",
        "title": "Influência sem autoridade",
        "summary": "Construir confiança, alinhar interesses e conseguir apoio para uma mudança quando você não manda em ninguém.",
        "status": "pronto",
        "lessons": [
          {
            "id": "lid-confianca-capital",
            "title": "Construir confiança e capital político",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Confiança é construída em pequenos depósitos; capital político é o saldo que você gasta quando precisa mudar algo.",
            "stepCount": 8
          },
          {
            "id": "lid-alinhar-times",
            "title": "Alinhar times com interesses diferentes",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Mapear quem quer o quê, separar posição de interesse e pré-alinhar para que a reunião só confirme o que já está combinado.",
            "stepCount": 8
          },
          {
            "id": "lid-discordar-escalar",
            "title": "Discordar e se comprometer; escalar do jeito certo",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como discordar com dados e em privado, apoiar a decisão final e escalar um problema sem trair ninguém.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: influência sem cargo",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "order",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "lideranca-f4",
        "title": "Mentoria e elevação do time",
        "summary": "Feedback que ajuda, delegação que desenvolve e como medir se o time está ficando mais forte sem você no meio.",
        "status": "pronto",
        "lessons": [
          {
            "id": "lid-mentoria-coaching-patrocinio",
            "title": "Mentoria, coaching e patrocínio",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Três formas diferentes de ajudar alguém a crescer: compartilhar experiência, fazer perguntas e usar o seu capital em favor da pessoa.",
            "stepCount": 8
          },
          {
            "id": "lid-review-ensina",
            "title": "Code review e design review como ensino",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como transformar revisões em ensino: comentários que explicam o porquê, níveis de severidade e perguntas no lugar de ordens.",
            "stepCount": 8
          },
          {
            "id": "lid-delegar-multiplicar",
            "title": "Delegar e multiplicar",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como um Principal deixa de ser gargalo: níveis de delegação, papéis claros e o hábito de tornar-se dispensável de propósito.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: elevar o time",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "order",
            "numeric",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "lideranca-f5",
        "title": "Conduzindo mudanças e crises grandes",
        "summary": "Liderar migrações longas, incidentes graves e reorganizações: comunicação, ritmo e decisões sob pressão.",
        "status": "pronto",
        "lessons": [
          {
            "id": "lid-migracao-varios-times",
            "title": "Liderar uma migração de vários times",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como transformar uma migração em produto interno: ondas, ferramentas, painel de adoção, prazo de desligamento e apoio aos times atrasados.",
            "stepCount": 8
          },
          {
            "id": "lid-incidente-diretoria",
            "title": "Incidente grave e comunicação com a diretoria",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como assumir o comando de um incidente grave, dividir papéis, comunicar em cadência fixa com a diretoria e proteger o time.",
            "stepCount": 8
          },
          {
            "id": "lid-gerenciar-mudanca",
            "title": "Gerenciando mudança: resistência, comunicação, quick wins",
            "minutes": 12,
            "level": "Avançado",
            "summary": "Como introduzir uma mudança que as pessoas não pediram: entender a resistência, comunicar com clareza, mostrar ganhos rápidos e manter o ritmo.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: conduzir mudanças e crises",
          "passPercent": 70,
          "questionCount": 10,
          "types": [
            "mcq",
            "multi",
            "order",
            "numeric",
            "aberta",
            "cenario"
          ]
        }
      }
    ],
    "mission": {
      "id": "lideranca-missao",
      "title": "Missão com IA: proposta de um programa de estabilidade",
      "summary": "Prepare com a IA uma RFC com ROI e um plano de influência, e ache os erros de conta, de alinhamento e de métrica dela.",
      "minutes": 40,
      "kind": "design",
      "passPercent": 70,
      "weights": {
        "plan": 15,
        "result": 35,
        "review": 25,
        "curve": 15,
        "teach": 10
      }
    }
  },
  {
    "id": "jogo-de-cintura",
    "title": "Criatividade e Jogo de Cintura",
    "tagline": "Resolva o que não está no manual: criatividade aplicada, improviso responsável e conversas difíceis no dia a dia.",
    "color": "teal",
    "icon": "sparkles",
    "level": "transversal",
    "phases": [
      {
        "id": "jogo-de-cintura-f1",
        "title": "Pensamento criativo para engenharia",
        "summary": "Técnicas para sair da primeira ideia: inverter o problema, mudar restrições, combinar soluções de outras áreas.",
        "status": "pronto",
        "lessons": [
          {
            "id": "jc-divergir-convergir",
            "title": "Divergir e convergir: muitas ideias antes de escolher",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Separar a hora de gerar ideias da hora de escolher evita ficar preso na primeira solução que apareceu.",
            "stepCount": 8
          },
          {
            "id": "jc-restricoes-analogias",
            "title": "Restrições como trampolim e analogias",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Uma restrição bem usada força ideias novas, e uma analogia de outro mundo (como a fila da padaria) dá pistas para o seu problema.",
            "stepCount": 7
          },
          {
            "id": "jc-tecnicas-praticas",
            "title": "Técnicas na prática: \"e se...?\", inverter, SCAMPER e pato",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Um kit de técnicas simples para destravar quando a cabeça empaca: perguntar \"e se\", inverter, SCAMPER, falar com o pato e dormir.",
            "stepCount": 7
          }
        ],
        "challenge": {
          "title": "Desafio: pensamento criativo",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "jogo-de-cintura-f2",
        "title": "Improviso com responsabilidade (gambiarra consciente)",
        "summary": "Quando a solução provisória é a decisão certa, como deixá-la segura e visível, e como garantir que ela não vire permanente sem querer.",
        "status": "pronto",
        "lessons": [
          {
            "id": "jc-gambiarra-quando",
            "title": "Quando uma solução provisória é a decisão certa",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Gambiarra não é palavrão: vira problema quando é escondida, sem prazo e sem dono. Consciente e com limites, pode ser a melhor decisão.",
            "stepCount": 8
          },
          {
            "id": "jc-gambiarra-cinto",
            "title": "Gambiarra com cinto de segurança",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Feature flag, prazo de validade, plano de volta e registro da dívida transformam o atalho em decisão controlada.",
            "stepCount": 8
          },
          {
            "id": "jc-macgyver-producao",
            "title": "O MacGyver de produção",
            "minutes": 10,
            "level": "Avançado",
            "summary": "Resolver com o que está à mão é uma habilidade valiosa, desde que dados e pessoas fiquem fora de risco.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: gambiarra consciente",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "jogo-de-cintura-f3",
        "title": "Conversas difíceis e negociação do dia a dia",
        "summary": "Dizer não sem fechar portas, negociar prazo e escopo e discordar de alguém mais sênior com respeito e dados.",
        "status": "pronto",
        "lessons": [
          {
            "id": "jc-dizer-nao",
            "title": "Dizer \"não\" (ou \"sim, se...\") sem queimar a ponte",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Um bom \"não\" reconhece o objetivo do outro, explica a restrição e oferece uma alternativa concreta.",
            "stepCount": 8
          },
          {
            "id": "jc-negociar-escopo-prazo",
            "title": "Negociar escopo e prazo: opções, não ultimatos",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Em vez de \"ou isso ou nada\", apresente duas ou três opções com custo e risco claros e deixe quem decide escolher.",
            "stepCount": 7
          },
          {
            "id": "jc-feedback-conflito",
            "title": "Dar e receber feedback; conflito entre colegas",
            "minutes": 11,
            "level": "Intermediário",
            "summary": "Feedback bom descreve fatos e impacto, e conflito entre colegas se resolve separando fato de interpretação.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: conversas difíceis",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "jogo-de-cintura-f4",
        "title": "Ambiguidade, pressão e prioridades em conflito",
        "summary": "Agir com informação incompleta, priorizar quando tudo é urgente e manter a cabeça fria sob pressão.",
        "status": "pronto",
        "lessons": [
          {
            "id": "jc-requisito-vago",
            "title": "Requisito vago: perguntas que destravam",
            "minutes": 10,
            "level": "Iniciante",
            "summary": "Perguntas curtas e bem escolhidas transformam \"faz mais inteligente\" em algo que dá para construir e testar.",
            "stepCount": 8
          },
          {
            "id": "jc-tres-chefes",
            "title": "Três chefes e um prazo: priorizar e tornar a troca visível",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Quando todo mundo diz \"urgente\", use critérios simples e mostre a troca: fazer A significa que B vai escorregar.",
            "stepCount": 8
          },
          {
            "id": "jc-sexta-18h",
            "title": "Sexta-feira às 18h: decidir sob pressão sem pânico",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Sob pressão, três perguntas rápidas e um combinado claro evitam o pânico, inclusive a coragem de dizer \"hoje não sobe\".",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: ambiguidade e pressão",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "aberta",
            "cenario"
          ]
        }
      },
      {
        "id": "jogo-de-cintura-f5",
        "title": "Leitura de contexto e política saudável",
        "summary": "Entender quem decide, o que cada área precisa e como circular entre times sem jogos de poder.",
        "status": "pronto",
        "lessons": [
          {
            "id": "jc-ler-a-sala",
            "title": "Ler a sala: interesses × posições",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "Por trás do \"sim\" e do \"não\" de cada pessoa há interesses. Descobri-los abre soluções que a discussão de posições não alcança.",
            "stepCount": 8
          },
          {
            "id": "jc-timing-canal-tom",
            "title": "Timing, canal e tom: a mesma mensagem em três lugares",
            "minutes": 10,
            "level": "Intermediário",
            "summary": "O que você diz importa, mas onde, quando e como você diz muda o resultado.",
            "stepCount": 8
          },
          {
            "id": "jc-politica-saudavel",
            "title": "Política saudável: crédito, aliados e limites",
            "minutes": 11,
            "level": "Avançado",
            "summary": "Política saudável é construir confiança e visibilidade com honestidade. Passou de manipular, mentir ou prejudicar alguém, vira problema.",
            "stepCount": 8
          }
        ],
        "challenge": {
          "title": "Desafio: contexto e política saudável",
          "passPercent": 70,
          "questionCount": 9,
          "types": [
            "mcq",
            "multi",
            "order",
            "aberta",
            "cenario"
          ]
        }
      }
    ],
    "mission": {
      "id": "jogo-de-cintura-missao",
      "title": "Missão com IA: sexta, 10h, e dois pedidos em conflito",
      "summary": "Use a IA como parceira de brainstorm numa semana apertada, escolha só as ideias que respeitam segurança e ética e ache as gambiarras, promessas e culpas que ela sugere.",
      "minutes": 35,
      "kind": "design",
      "passPercent": 70,
      "weights": {
        "plan": 15,
        "result": 35,
        "review": 25,
        "curve": 15,
        "teach": 10
      }
    }
  }
];
