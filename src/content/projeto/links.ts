/**
 * Índice de links (etapas 2 e 7): oráculo das consultas e geradores de logs com criações,
 * cliques, recriações, cliques antes da criação e consultas `URL c`, `CONTA c`, `TOP k`.
 */
import type { MissionParams, MissionRng } from '../types';
import {
  asciiLinha, clique, cliqueConta, criar, ERRO_CLIENTE, ERRO_SERVIDOR, ignorada, invalida, lerLinha, novaUrl, novoCodigo, ranking, SUCESSO,
} from './world';

const num = (p: MissionParams, k: string) => p[k] as number;

/**
 * Oráculo das consultas. `expiraSeg` = null: links não expiram (etapa 2). Com número (etapa 7):
 * clique só conta se `t − criado < expiraSeg`; "agora" = hora da última linha VÁLIDA;
 * `URL` de link expirado = `410`; `TOP` só considera links válidos agora.
 */
export function responder(p: MissionParams, linhas: string[], consultas: string[], expiraSeg: number | null): string[] {
  const links = new Map<string, { url: string; criado: number; n: number }>();
  const manterPrimeiro = num(p, 'manterPrimeiro') === 1;
  let agora = 0;
  for (const b of linhas) {
    const l = lerLinha(p, b);
    if (typeof l === 'string') continue;
    agora = l.t;
    const ex = links.get(l.cod);
    if (l.tipo === 'CRIAR') {
      if (!ex) links.set(l.cod, { url: l.url, criado: l.t, n: 0 });
      else if (!manterPrimeiro) {
        ex.url = l.url;
        ex.criado = l.t;
      }
    } else if (ex && cliqueConta(p, l.status) && (expiraSeg === null || l.t - ex.criado < expiraSeg)) {
      ex.n++;
    }
  }
  const vivo = (x: { criado: number }) => expiraSeg === null || agora - x.criado < expiraSeg;
  let rank: string[] | null = null;
  return consultas.map((q) => {
    const [tipo, arg] = q.split(' ');
    if (tipo === 'TOP') {
      rank ??= ranking([...links].filter(([, x]) => vivo(x)).map(([cod, x]) => ({ cod, n: x.n })));
      return rank.slice(0, Number(arg)).join(',') || '-';
    }
    const ex = links.get(arg);
    if (!ex) return '404';
    if (tipo === 'URL') return vivo(ex) ? ex.url : '410';
    return String(ex.n);
  });
}

export type LogLinks = { linhas: string[]; criados: string[]; t: number };

export type LinkOpts = {
  links: number;
  cliques: number;
  /** Maior intervalo (s) entre eventos. */
  passoMax?: number;
  t0?: number;
  /** Recriações de códigos já criados (URL nova). */
  duplicados?: number;
  /** Cliques em códigos que só serão criados depois. */
  antes?: number;
  /** Probabilidade de clique com status de erro. */
  erros?: number;
  invalidas?: number;
  ignoradas?: number;
  bagunca?: boolean;
};

/** Log cronológico de criações e cliques (+ inválidas/ignoradas espalhadas). */
export function logLinks(rng: MissionRng, p: MissionParams, o: LinkOpts): LogLinks {
  const usados = new Set<string>();
  const futuros = Array.from({ length: o.links }, () => novoCodigo(rng, p, usados));
  const criados: string[] = [];
  const left = { criar: o.links, clique: o.cliques, dup: o.duplicados ?? 0, antes: o.antes ?? 0 };
  let t = o.t0 ?? rng.int(7 * 3600, 12 * 3600);
  const out: string[] = [];
  const statusDe = () => (rng.next() < (o.erros ?? 0.2) ? rng.pick([...ERRO_CLIENTE, ...ERRO_SERVIDOR]) : rng.pick(SUCESSO));
  for (;;) {
    const can = {
      criar: left.criar,
      clique: criados.length > 0 ? left.clique : 0,
      dup: criados.length > 0 ? left.dup : 0,
      antes: futuros.length > criados.length ? left.antes : 0,
    };
    const total = can.criar + can.clique + can.dup + can.antes;
    if (total === 0) break;
    t = Math.min(86399, t + rng.int(0, o.passoMax ?? 30));
    let r = rng.int(1, total);
    const bag = o.bagunca && rng.next() < 0.4;
    if ((r -= can.criar) <= 0) {
      const cod = futuros[criados.length];
      criados.push(cod);
      out.push(criar(rng, t, cod, novaUrl(rng), bag));
      left.criar--;
    } else if ((r -= can.clique) <= 0) {
      out.push(clique(rng, t, rng.pick(criados), statusDe(), rng.int(3, 900), bag));
      left.clique--;
    } else if ((r -= can.dup) <= 0) {
      out.push(criar(rng, t, rng.pick(criados), novaUrl(rng), bag));
      left.dup--;
    } else {
      out.push(clique(rng, t, futuros[rng.int(criados.length, futuros.length - 1)], rng.pick(SUCESSO), rng.int(3, 300), bag));
      left.antes--;
    }
  }
  for (let i = 0; i < (o.invalidas ?? 0); i++) out.splice(rng.int(0, out.length), 0, invalida(rng, p, rng.int(0, 86399)));
  for (let i = 0; i < (o.ignoradas ?? 0); i++) out.splice(rng.int(0, out.length), 0, ignorada(rng, p));
  // Ainda sobra algum código "futuro" (nunca criado)? Fica como inexistente.
  return { linhas: out, criados, t };
}

/** Consultas: URL/CONTA de códigos criados (e alguns inexistentes) e alguns TOP k. */
export function consultas(rng: MissionRng, p: MissionParams, criados: string[], n: number, o: { inexistentes?: number; tops?: number; kMax?: number } = {}): string[] {
  const out: string[] = [];
  const fakes = new Set(criados);
  for (let i = 0; i < n; i++) {
    const r = rng.next();
    if (r < (o.tops ?? 0.1)) out.push(`TOP ${rng.int(1, o.kMax ?? 3)}`);
    else {
      const cod = criados.length === 0 || rng.next() < (o.inexistentes ?? 0.1) ? novoCodigo(rng, p, fakes) : rng.pick(criados);
      out.push(`${rng.next() < 0.5 ? 'URL' : 'CONTA'} ${cod}`);
    }
  }
  return out;
}

/** Argumentos válidos de um caso de consultas (linhas ASCII, consultas bem formadas). */
export function consultasValidas(p: MissionParams, args: unknown[]): string | null {
  const [linhas, qs] = args as [unknown, unknown];
  if (args.length !== 2 || !Array.isArray(linhas) || !Array.isArray(qs)) return 'esperado [linhas, consultas]';
  if (!linhas.every((l) => typeof l === 'string' && asciiLinha(l) && l.length <= 200)) return 'linha fora de ASCII imprimível';
  if (qs.length === 0) return 'precisa de pelo menos 1 consulta';
  for (const q of qs) {
    if (typeof q !== 'string') return 'consulta não é texto';
    const m = /^(URL|CONTA) ([a-z0-9]+)$/.exec(q);
    if (m) {
      if (m[2].length < num(p, 'codMin') || m[2].length > num(p, 'codMax')) return `consulta com código de tamanho inválido: ${q}`;
      continue;
    }
    const t = /^TOP ([0-9]+)$/.exec(q);
    if (!t || Number(t[1]) < 1 || Number(t[1]) > 10) return `consulta malformada: ${q}`;
  }
  return null;
}
