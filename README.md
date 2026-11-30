# Study Board

Jornada interativa de estudo para engenharia de software: lições curtas, exemplos e desafios com questões para praticar, tudo rodando no navegador (roteamento por hash, funciona em qualquer subcaminho).

## Disciplinas

1. **Algoritmos**
2. **Pensamento computacional**
3. **Solução de problemas**
4. **System Design**

## Como rodar

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run check      # checagem de tipos (tsc)
npm run validate   # valida o conteúdo (ids, fases, desafios) e o manifesto
npm run manifest   # regenera src/content/manifest.generated.ts (automático em dev/build/check)
npm run build      # build de produção em dist/ (um chunk por trilha, carregado sob demanda)
```

Cada trilha pode ter uma **Missão com IA** (`#/m/<trilha>`). É um problema maior, com parâmetros por semente, e
passa por estas etapas:

- planejamento antes de usar a IA;
- resultado verificado (testes ocultos num Web Worker ou contas conferidas);
- revisão de uma resposta de IA com erros plantados;
- mudança de requisito;
- teach-back.

Para escrever ou editar conteúdo, inclusive missões, veja o [CONTENT_GUIDE.md](./CONTENT_GUIDE.md).

## Créditos

Design inspirado em byte-sized-algorithms.vercel.app e designed-to-scale.vercel.app, de @DilumSanjaya, com conteúdo original.
