/**
 * Configuração da cobertura de linguagens (JavaScript, Python, Java, C#).
 *
 * A tradução chegou a 100% (2026-12-03): o modo estrito está LIGADO. `npm run validate` (e o CI
 * no deploy) falha se aparecer código ou texto em JavaScript sem as versões em Python, Java e C#.
 * `--no-strict-langs` desliga numa execução local, se precisar.
 */
export const STRICT_LANGS_DEFAULT = true;

/**
 * Menções a JavaScript que são INTENCIONAIS (ex.: uma lição que compara linguagens, ou um
 * trecho que só existe em JS). `where` é o começo do local que o validador imprime
 * (ex.: `'pensamento-f2 › pensamento-variaveis › passo 3'`); `reason` explica o porquê.
 */
export const LANG_ALLOW: { where: string; reason: string }[] = [];
