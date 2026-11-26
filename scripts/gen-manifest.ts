/**
 * `npm run manifest` — gera `src/content/manifest.generated.ts` a partir do
 * conteúdo completo (`toMeta()` de cada disciplina). Roda sozinho antes de
 * `dev`, `build` e `check`. O `validate` NÃO regenera: ele falha se o arquivo
 * commitado divergir do conteúdo.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { disciplines } from '../src/content/full';
import { toMeta } from '../src/content/meta';

const target = fileURLToPath(new URL('../src/content/manifest.generated.ts', import.meta.url));

const body =
  `/* Arquivo GERADO por scripts/gen-manifest.ts — não edite à mão (rode \`npm run manifest\`). */\n` +
  `import type { DisciplineMeta } from './meta';\n\n` +
  `export const manifest: DisciplineMeta[] = ${JSON.stringify(disciplines.map(toMeta), null, 2)};\n`;

let current = '';
try {
  current = readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
} catch {
  /* ainda não existe */
}
if (current === body) {
  console.log('manifesto em dia');
} else {
  writeFileSync(target, body, 'utf8');
  console.log(`manifesto gerado: ${disciplines.length} disciplinas (${(body.length / 1024).toFixed(1)} kB)`);
}
