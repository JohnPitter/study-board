/**
 * Disciplina de teste usada SÓ em `npm run dev` (registrada em `content/index.ts`
 * fora da lista `disciplines`): exercita `aberta`/`cenario` dentro do desafio real
 * (`#/c/dev-f1`, revisão do resultado e progresso salvo) e da lição real
 * (`#/l/dev-exercicios/1`, check em largura total). Não aparece no mapa nem no validador.
 */
import type { Discipline } from '../content/types';
import { abertaSample, cenarioSample, questionSamples } from './samples';

export const devDiscipline: Discipline = {
  id: 'dev',
  title: 'Dev · exercícios de produção',
  tagline: 'Fixture de desenvolvimento.',
  color: 'blue',
  icon: 'drafting-compass',
  level: 'staff',
  phases: [
    {
      id: 'dev-f1',
      title: 'Fixture: aberta e cenário',
      summary: 'Fase de teste.',
      lessons: [
        {
          id: 'dev-exercicios',
          title: 'Fixture: checks de produção',
          minutes: 5,
          level: 'Avançado',
          summary: 'Testa os checks aberta/cenario no layout real da lição.',
          objectives: ['Escrever uma resposta e se autoavaliar', 'Tomar decisões encadeadas'],
          steps: [
            {
              title: 'Resposta escrita',
              kind: 'pratica',
              body: ['Escreva sua resposta no exercício em largura total abaixo do palco.'],
              visual: { type: 'compare', left: { title: 'Reconhecer', points: ['Escolher entre opções'] }, right: { title: 'Produzir', points: ['Escrever e decidir'] } },
              check: abertaSample,
            },
            {
              title: 'Simulação',
              kind: 'pratica',
              body: ['Conduza o incidente decidindo passo a passo.'],
              check: cenarioSample,
            },
            { title: 'Fim', kind: 'resumo', body: ['Fim da fixture.'] },
          ],
        },
      ],
      challenge: {
        title: 'Desafio de teste: aberta + cenário',
        intro: 'Três questões: uma fechada, uma escrita e uma simulação.',
        passPercent: 60,
        questions: [questionSamples[0], abertaSample, cenarioSample],
      },
    },
  ],
};
