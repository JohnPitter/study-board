/**
 * Configuração da cobertura de linguagens (JavaScript, Python, Java, C#).
 *
 * Enquanto a tradução não termina, `npm run validate` só AVISA dos itens sem tradução
 * (com a contagem por trilha/fase) e o app mostra o exemplo em JavaScript com um selo.
 * `npm run validate -- --strict-langs` transforma os avisos em erros.
 *
 * QUANDO A TRADUÇÃO TERMINAR: troque `STRICT_LANGS_DEFAULT` para `true`. A partir daí o CI
 * (`npm run validate` no deploy) falha se aparecer código ou texto em JavaScript sem tradução.
 * (`--no-strict-langs` desliga numa execução local, se precisar.)
 */
export const STRICT_LANGS_DEFAULT = false;

/**
 * Menções a JavaScript que são INTENCIONAIS (ex.: uma lição que compara linguagens, ou um
 * trecho que só existe em JS). `where` é o começo do local que o validador imprime
 * (ex.: `'pensamento-f2 › pensamento-variaveis › passo 3'`); `reason` explica o porquê.
 */
export const LANG_ALLOW: { where: string; reason: string }[] = [];
