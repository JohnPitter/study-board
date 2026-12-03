/**
 * O "mundo" do projeto: números e regras comuns a todas as etapas, derivados SÓ da semente
 * (`world(semente)`), o leitor de linhas do log (oráculo em TS) e os geradores de linhas.
 *
 * Formato do log do Curtinho (uma linha por evento, campos separados por 1+ espaços):
 *   HH:MM:SS CRIAR  <codigo> <url>
 *   HH:MM:SS CLIQUE <codigo> <status> <ms>
 * Linhas em branco e comentários (prefixo da semente) são IGNORADAS; o resto que não segue
 * as regras é INVÁLIDO. Só ASCII e espaços (sem tabs), para as 4 linguagens lerem igual.
 */
import type { MissionParams, MissionRng } from '../types';
import { makeRng } from '../../lib/missions';

const num = (p: MissionParams, k: string) => p[k] as number;

/** Números e regras do projeto para uma semente (iguais em todas as etapas). */
export function world(seed: string): MissionParams {
  const rng = makeRng(`projeto|${seed}|mundo`);
  const comentario = rng.pick(['#', '//']);
  const codMin = rng.pick([4, 5]);
  const codMax = rng.pick([6, 7, 8]);
  const soSucesso = rng.pick([0, 1]);
  const manterPrimeiro = rng.pick([0, 1]);

  // Capacidade (etapa 3): réplicas = ceil(...) longe de inteiro, para a estimativa não "virar" o arredondamento.
  const razaoLeitura = rng.pick([20, 50, 80, 100, 150]);
  const fatorPico = rng.pick([2, 3, 4, 5]);
  const bytesLink = rng.pick([250, 300, 400, 500]);
  const anos = rng.pick([3, 5, 10]);
  const copias = rng.pick([2, 3]);
  const capReplica = rng.pick([2000, 3000, 5000]);
  const cacheHit = rng.pick([80, 90, 95]);
  let criacoesDia = rng.pick([150_000, 250_000, 400_000, 600_000, 900_000, 1_500_000]);
  const frac = (x: number) => x - Math.floor(x);
  const ok = (c: number) => {
    const pico = ((c * razaoLeitura) / 86400) * fatorPico;
    const a = pico / capReplica;
    const b = (pico * (100 - cacheHit)) / 100 / capReplica;
    return frac(a) > 0.15 && frac(a) < 0.85 && frac(b) > 0.15 && frac(b) < 0.85;
  };
  for (let k = 0; k < 400 && !ok(criacoesDia); k++) criacoesDia += 10_000;

  return {
    comentario,
    comentarioOutro: comentario === '#' ? '//' : '#',
    codMin,
    codMax,
    soSucesso,
    cliqueTexto: soSucesso ? 'só os cliques com status de sucesso (200 a 399)' : 'todos os cliques válidos (qualquer status)',
    manterPrimeiro,
    duplicadoTexto: manterPrimeiro ? 'vale o PRIMEIRO: a recriação é ignorada' : 'vale o ÚLTIMO: a recriação troca o destino',
    criacoesDia,
    razaoLeitura,
    fatorPico,
    bytesLink,
    anos,
    copias,
    capReplica,
    cacheHit,
    limiteErro: rng.pick([5, 10, 20]),
    timeoutMs: rng.pick([800, 1000, 1500, 2000]),
    minReq: rng.pick([10, 20]),
    expiraMin: rng.pick([10, 15, 20, 30]),
  };
}

/** Parâmetros mostrados em todas as etapas que leem o log. */
export const LOG_SHOWN = [
  { key: 'comentario', label: 'Comentário começa com', format: '`{comentario}`' },
  { key: 'codMin', label: 'Código curto', format: '{codMin} a {codMax} caracteres (a-z, 0-9)' },
  { key: 'cliqueTexto', label: 'Clique que conta', format: '{cliqueTexto}' },
];

/* ------------------------------------------------------------------ */
/* Oráculo: leitura de uma linha                                       */
/* ------------------------------------------------------------------ */

export type Evento =
  | { tipo: 'CRIAR'; t: number; hhmm: string; cod: string; url: string }
  | { tipo: 'CLIQUE'; t: number; hhmm: string; cod: string; status: number; ms: number };

export type Lida = Evento | 'ignorada' | 'invalida';

export function codigoValido(p: MissionParams, c: string): boolean {
  return c.length >= num(p, 'codMin') && c.length <= num(p, 'codMax') && /^[a-z0-9]+$/.test(c);
}

/** Lê uma linha do log pelas regras do projeto. */
export function lerLinha(p: MissionParams, bruta: string): Lida {
  const linha = bruta.trim();
  if (linha === '' || linha.startsWith(String(p.comentario))) return 'ignorada';
  const f = linha.split(/ +/);
  const h = f[0];
  if (!/^[0-9]{2}:[0-9]{2}:[0-9]{2}$/.test(h)) return 'invalida';
  const hh = Number(h.slice(0, 2));
  const mm = Number(h.slice(3, 5));
  const ss = Number(h.slice(6, 8));
  if (hh > 23 || mm > 59 || ss > 59) return 'invalida';
  const t = hh * 3600 + mm * 60 + ss;
  const hhmm = h.slice(0, 5);
  if (f[1] === 'CRIAR' && f.length === 4 && codigoValido(p, f[2]) && /^https?:\/\/./.test(f[3])) {
    return { tipo: 'CRIAR', t, hhmm, cod: f[2], url: f[3] };
  }
  if (f[1] === 'CLIQUE' && f.length === 5 && codigoValido(p, f[2]) && /^[0-9]{3}$/.test(f[3]) && /^[0-9]{1,6}$/.test(f[4])) {
    const status = Number(f[3]);
    if (status >= 100 && status <= 599) return { tipo: 'CLIQUE', t, hhmm, cod: f[2], status, ms: Number(f[4]) };
  }
  return 'invalida';
}

/** O clique conta para TOP/CONTA pela regra da semente? */
export function cliqueConta(p: MissionParams, status: number): boolean {
  return num(p, 'soSucesso') !== 1 || (status >= 200 && status <= 399);
}

/** Ranking: mais cliques primeiro; empate = código em ordem alfabética (ASCII). */
export function ranking(entries: { cod: string; n: number }[]): string[] {
  return [...entries].sort((a, b) => b.n - a.n || (a.cod < b.cod ? -1 : a.cod > b.cod ? 1 : 0)).map((e) => e.cod);
}

/* ------------------------------------------------------------------ */
/* Geradores de linhas                                                 */
/* ------------------------------------------------------------------ */

const ALFA = 'abcdefghijklmnopqrstuvwxyz0123456789';
const DOMINIOS = ['exemplo.com', 'loja.exemplo.com.br', 'blog.teste.dev', 'docs.exemplo.org', 'eventos.exemplo.net', 'cursos.exemplo.com'];
const CAMINHOS = ['promo/natal', 'p/1042', 'artigo/como-estudar', 'evento/2026?utm=app', 'aula/7', 'carrinho?id=88', 'perfil/ana', 'busca?q=sapato'];

export const SUCESSO = [200, 200, 200, 301, 302];
export const ERRO_CLIENTE = [404, 410, 429];
export const ERRO_SERVIDOR = [500, 502, 503, 504];

export function hora(t: number): string {
  const s = Math.max(0, Math.min(86399, t));
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
}

export function novoCodigo(rng: MissionRng, p: MissionParams, usados?: Set<string>, len?: number): string {
  for (;;) {
    const n = len ?? rng.int(num(p, 'codMin'), num(p, 'codMax'));
    let c = '';
    for (let i = 0; i < n; i++) c += ALFA[rng.int(0, ALFA.length - 1)];
    if (!usados || !usados.has(c)) {
      usados?.add(c);
      return c;
    }
  }
}

export function novaUrl(rng: MissionRng): string {
  return `${rng.next() < 0.8 ? 'https' : 'http'}://${rng.pick(DOMINIOS)}/${rng.pick(CAMINHOS)}`;
}

/** Junta campos com 1 espaço; com `bagunca`, às vezes 2–3 espaços e espaços nas pontas. */
export function juntar(rng: MissionRng, campos: string[], bagunca = false): string {
  if (!bagunca) return campos.join(' ');
  const sp = () => ' '.repeat(rng.int(1, 3));
  return `${rng.next() < 0.5 ? sp() : ''}${campos.join(sp())}${rng.next() < 0.5 ? sp() : ''}`;
}

export function criar(rng: MissionRng, t: number, cod: string, url: string, bagunca = false): string {
  return juntar(rng, [hora(t), 'CRIAR', cod, url], bagunca);
}

export function clique(rng: MissionRng, t: number, cod: string, status: number, ms: number, bagunca = false): string {
  return juntar(rng, [hora(t), 'CLIQUE', cod, String(status), String(ms)], bagunca);
}

/** Linha ignorada (em branco ou comentário da semente). */
export function ignorada(rng: MissionRng, p: MissionParams): string {
  const r = rng.next();
  if (r < 0.25) return '';
  if (r < 0.4) return '   ';
  return `${rng.next() < 0.3 ? '  ' : ''}${p.comentario} ${rng.pick(['deploy das 10h', 'lote noturno', 'verificar campanha', 'teste de carga', 'TODO limpar'])}`;
}

/** Tipos de linha inválida (cada uma quebra exatamente UMA regra). */
export const INVALIDAS = [
  'hora', 'tipo', 'campos', 'codigo', 'url', 'status', 'ms', 'comentario-outro',
] as const;
export type Invalida = (typeof INVALIDAS)[number];

/** Uma linha inválida do tipo pedido (com hora `t` válida quando a regra quebrada não é a hora). */
export function invalida(rng: MissionRng, p: MissionParams, t: number, kind: Invalida = rng.pick(INVALIDAS)): string {
  const cod = novoCodigo(rng, p);
  const h = hora(t);
  switch (kind) {
    case 'hora':
      return `${rng.pick(['24:00:00', '7:05:00', '12:60:01', '12:00', '10:15:61', '1O:00:00', '99:99:99'])} ${rng.next() < 0.5 ? `CRIAR ${cod} ${novaUrl(rng)}` : `CLIQUE ${cod} 200 35`}`;
    case 'tipo':
      return `${h} ${rng.pick(['APAGAR', 'criar', 'Clique', 'VISITA', 'CRIA'])} ${cod} ${rng.next() < 0.5 ? novaUrl(rng) : '200 35'}`;
    case 'campos':
      return rng.pick([
        `${h} CRIAR ${cod}`,
        `${h} CRIAR ${cod} ${novaUrl(rng)} extra`,
        `${h} CLIQUE ${cod} 200`,
        `${h} CLIQUE ${cod} 200 35 9`,
        `${h}`,
      ]);
    case 'codigo': {
      const ruim = rng.pick([
        novoCodigo(rng, p, undefined, num(p, 'codMin') - 1),
        novoCodigo(rng, p, undefined, num(p, 'codMax') + 1),
        `${cod.slice(0, -1)}X`,
        `${cod.slice(0, -1)}-`,
        `${cod.slice(0, -1)}_`,
      ]);
      return rng.next() < 0.5 ? `${h} CRIAR ${ruim} ${novaUrl(rng)}` : `${h} CLIQUE ${ruim} 200 41`;
    }
    case 'url':
      return `${h} CRIAR ${cod} ${rng.pick(['ftp://exemplo.com/x', 'www.exemplo.com', 'https://', 'exemplo.com/promo', 'http:/exemplo.com', 'HTTPS://EXEMPLO.COM'])}`;
    case 'status':
      return `${h} CLIQUE ${cod} ${rng.pick(['2OO', '99', '600', '1000', '-200', 'ok'])} ${rng.int(5, 900)}`;
    case 'ms':
      return `${h} CLIQUE ${cod} 200 ${rng.pick(['-5', '12.5', '1234567', 'abc', '3s'])}`;
    case 'comentario-outro':
      return `${p.comentarioOutro} ${rng.pick(['nota do plantao', 'ignorar?', 'linha de teste'])}`;
  }
}

/** Confere que um texto só tem ASCII imprimível + espaço (sem tabs nem quebras). */
export function asciiLinha(s: string): boolean {
  return /^[\x20-\x7e]*$/.test(s);
}
