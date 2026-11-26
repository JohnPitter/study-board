/**
 * `npm run validate` — confere o conteúdo de todas as disciplinas e as
 * amostras da galeria. Sai com código 1 se houver erro.
 */
import { disciplines } from '../src/content/full';
import { contentLoaders } from '../src/content/chunks';
import { manifest } from '../src/content/manifest.generated';
import { diffMeta, toMeta } from '../src/content/meta';
import type { Discipline } from '../src/content/types';
import { validateContent } from '../src/content/validate';
import { questionSamples, visualSamples } from '../src/dev/samples';
import { iconNames } from '../src/ui/icons';

const samples: Discipline = {
  id: 'amostras',
  title: 'Amostras',
  tagline: 'galeria',
  color: 'green',
  icon: 'box',
  phases: [
    {
      id: 'amostras-f1',
      title: 'Galeria',
      summary: 'amostras',
      lessons: visualSamples.map((s, i) => ({
        id: `amostras-galeria-${i}`,
        title: s.title,
        minutes: 1,
        level: 'Iniciante' as const,
        summary: 'amostra',
        objectives: ['conferir'],
        steps: [{ title: s.title, kind: 'exemplo' as const, body: ['x'], visual: s.visual }],
      })),
      challenge: { title: 'Amostras', intro: 'x', questions: [...questionSamples, ...questionSamples].slice(0, 8) },
    },
  ],
};

const issues = [
  ...validateContent(disciplines, { iconNames }),
  ...validateContent([samples], { iconNames }).map((i) => ({ ...i, where: `[galeria] ${i.where}` })),
];

// O manifesto leve (usado pelo app) não pode divergir do conteúdo completo.
// Compara por estrutura (não por bytes: CRLF/indentação não importam).
const manifestDiff = diffMeta(disciplines.map(toMeta), manifest);
if (manifestDiff) {
  issues.push({ level: 'error', where: 'manifest.generated.ts', message: `diverge do conteúdo (rode \`npm run manifest\`): ${manifestDiff}` });
}
const loaderIds = Object.keys(contentLoaders).sort().join(', ');
const manifestIds = manifest.map((d) => d.id).sort().join(', ');
if (loaderIds !== manifestIds) {
  issues.push({ level: 'error', where: 'chunks.ts', message: `loaders (${loaderIds}) ≠ trilhas do manifesto (${manifestIds})` });
}

const errors = issues.filter((i) => i.level === 'error');
const warnings = issues.filter((i) => i.level === 'warning');

let lessons = 0;
let ready = 0;
let questions = 0;
for (const d of disciplines) for (const p of d.phases) {
  if ((p.status ?? 'pronto') === 'pronto') {
    ready++;
    lessons += p.lessons.length;
    questions += p.challenge?.questions.length ?? 0;
  }
}

for (const w of warnings) console.warn(`aviso  ${w.where}: ${w.message}`);
for (const e of errors) console.error(`ERRO   ${e.where}: ${e.message}`);
console.log(
  `\n${disciplines.length} disciplinas · ${disciplines.reduce((n, d) => n + d.phases.length, 0)} fases (${ready} prontas) · ` +
    `${lessons} lições · ${questions} questões de desafio`,
);
console.log(errors.length ? `✗ ${errors.length} erro(s), ${warnings.length} aviso(s)` : `✓ conteúdo válido (${warnings.length} aviso(s))`);
process.exit(errors.length ? 1 : 0);
