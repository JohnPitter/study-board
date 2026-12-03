/**
 * Programas completos do modo local do Projeto final, por linguagem: leem o arquivo de
 * entrada (caminho no argumento, ou a entrada padrão), chamam a função do aluno no lugar de
 * `@@FUNCAO@@` e imprimem UMA linha por caso. Sem `{chave}` aqui: nada é preenchido.
 *
 * Três formatos de caso:
 * - LOG: `k` + k linhas do log                           (etapas 1 e 4)
 * - CONSULTAS: `k q` + k linhas do log + q consultas      (etapas 2 e 7)
 */
import type { CodeLang } from '../types';

type Main = Record<CodeLang, string>;

const JS_READ = String.raw`const fs = require('fs');

@@FUNCAO@@

// Lê o arquivo de entrada (caminho no argumento, ou a entrada padrão) e imprime uma linha por caso.
const linhas = fs.readFileSync(process.argv[2] ?? 0, 'utf8').replace(/^﻿/, '').split('\n').map((l) => l.replace(/\r$/, ''));
let pos = 0;
const casos = Number(linhas[pos++]);
const saida = [];
for (let c = 0; c < casos; c++) {`;

const PY_READ = String.raw`import sys

@@FUNCAO@@


def main():
    # Lê o arquivo de entrada (caminho no argumento, ou a entrada padrão) e imprime uma linha por caso.
    if len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8-sig", newline="") as f:
            texto = f.read()
    else:
        sys.stdin.reconfigure(encoding="utf-8-sig")
        texto = sys.stdin.read()
    linhas = texto.replace("\r\n", "\n").split("\n")
    pos = 1
    for _ in range(int(linhas[0])):`;

const JAVA_HEAD = String.raw`import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {
`;

const JAVA_READ = String.raw`
    // Lê o arquivo de entrada (caminho no argumento, ou a entrada padrão) e imprime uma linha por caso.
    public static void main(String[] args) throws IOException {
        InputStream fonte = args.length > 0 ? new FileInputStream(args[0]) : System.in;
        BufferedReader in = new BufferedReader(new InputStreamReader(fonte, StandardCharsets.UTF_8));
        StringBuilder saida = new StringBuilder();
        int casos = Integer.parseInt(in.readLine().replace("﻿", "").trim());
        for (int c = 0; c < casos; c++) {`;

const CS_HEAD = String.raw`using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;

public static class Program
{`;

const CS_READ = String.raw`
    // Lê o arquivo de entrada (caminho no argumento, ou a entrada padrão) e imprime uma linha por caso.
    public static void Main(string[] args)
    {
        string texto = args.Length > 0 ? File.ReadAllText(args[0], Encoding.UTF8) : Console.In.ReadToEnd();
        string[] linhas = texto.TrimStart('﻿').Replace("\r", "").Split('\n');
        int pos = 0;
        int casos = int.Parse(linhas[pos++].Trim());
        var saida = new StringBuilder();
        for (int c = 0; c < casos; c++)
        {`;

/** Etapa 1: resumo do log (`criados cliques invalidas top`). */
export const MAIN_RESUMO: Main = {
  javascript: String.raw`${JS_READ}
  const k = Number(linhas[pos++]);
  const log = linhas.slice(pos, pos + k);
  pos += k;
  saida.push(resumirLog(log).join(' '));
}
console.log(saida.join('\n'));
`,
  python: String.raw`${PY_READ}
        k = int(linhas[pos])
        criados, cliques, invalidas, top = resumir_log(linhas[pos + 1:pos + 1 + k])
        pos += 1 + k
        print(criados, cliques, invalidas, top)


main()
`,
  java: String.raw`${JAVA_HEAD}
    record Resumo(int criados, int cliques, int invalidas, String top) {}

    @@FUNCAO@@
${JAVA_READ}
            int k = Integer.parseInt(in.readLine().trim());
            List<String> log = new ArrayList<>();
            for (int i = 0; i < k; i++) log.add(in.readLine());
            Resumo r = resumirLog(log);
            saida.append(r.criados()).append(' ').append(r.cliques()).append(' ')
                 .append(r.invalidas()).append(' ').append(r.top()).append('\n');
        }
        System.out.print(saida);
    }
}
`,
  csharp: String.raw`${CS_HEAD}
    public record Resumo(int Criados, int Cliques, int Invalidas, string Top);

    @@FUNCAO@@
${CS_READ}
            int k = int.Parse(linhas[pos++].Trim());
            var log = linhas[pos..(pos + k)].ToList();
            pos += k;
            var r = ResumirLog(log);
            saida.Append(r.Criados).Append(' ').Append(r.Cliques).Append(' ').Append(r.Invalidas).Append(' ').Append(r.Top).Append('\n');
        }
        Console.Write(saida);
    }
}
`,
};

/** Etapa 4: um diagnóstico por caso (`HH:MM falhas/total p95` ou `OK`). */
export const MAIN_DIAGNOSTICO: Main = {
  javascript: String.raw`${JS_READ}
  const k = Number(linhas[pos++]);
  saida.push(diagnosticar(linhas.slice(pos, pos + k)));
  pos += k;
}
console.log(saida.join('\n'));
`,
  python: String.raw`${PY_READ}
        k = int(linhas[pos])
        print(diagnosticar(linhas[pos + 1:pos + 1 + k]))
        pos += 1 + k


main()
`,
  java: String.raw`${JAVA_HEAD}
    @@FUNCAO@@
${JAVA_READ}
            int k = Integer.parseInt(in.readLine().trim());
            List<String> log = new ArrayList<>();
            for (int i = 0; i < k; i++) log.add(in.readLine());
            saida.append(diagnosticar(log)).append('\n');
        }
        System.out.print(saida);
    }
}
`,
  csharp: String.raw`${CS_HEAD}
    @@FUNCAO@@
${CS_READ}
            int k = int.Parse(linhas[pos++].Trim());
            saida.Append(Diagnosticar(linhas[pos..(pos + k)].ToList())).Append('\n');
            pos += k;
        }
        Console.Write(saida);
    }
}
`,
};

/** Etapas 2 e 7: respostas das consultas, separadas por espaço, numa linha por caso. */
export const MAIN_CONSULTAS: Main = {
  javascript: String.raw`${JS_READ}
  const [k, q] = linhas[pos++].trim().split(/ +/).map(Number);
  const log = linhas.slice(pos, pos + k);
  const consultas = linhas.slice(pos + k, pos + k + q);
  pos += k + q;
  saida.push(responderConsultas(log, consultas).join(' '));
}
console.log(saida.join('\n'));
`,
  python: String.raw`${PY_READ}
        k, q = map(int, linhas[pos].split())
        log = linhas[pos + 1:pos + 1 + k]
        consultas = linhas[pos + 1 + k:pos + 1 + k + q]
        pos += 1 + k + q
        print(" ".join(responder_consultas(log, consultas)))


main()
`,
  java: String.raw`${JAVA_HEAD}
    @@FUNCAO@@
${JAVA_READ}
            String[] cab = in.readLine().trim().split(" +");
            int k = Integer.parseInt(cab[0]);
            int q = Integer.parseInt(cab[1]);
            List<String> log = new ArrayList<>();
            for (int i = 0; i < k; i++) log.add(in.readLine());
            List<String> consultas = new ArrayList<>();
            for (int i = 0; i < q; i++) consultas.add(in.readLine());
            saida.append(String.join(" ", responderConsultas(log, consultas))).append('\n');
        }
        System.out.print(saida);
    }
}
`,
  csharp: String.raw`${CS_HEAD}
    @@FUNCAO@@
${CS_READ}
            var cab = linhas[pos++].Split(' ', StringSplitOptions.RemoveEmptyEntries);
            int k = int.Parse(cab[0]);
            int q = int.Parse(cab[1]);
            var log = linhas[pos..(pos + k)].ToList();
            var consultas = linhas[(pos + k)..(pos + k + q)].ToList();
            pos += k + q;
            saida.Append(string.Join(" ", ResponderConsultas(log, consultas))).Append('\n');
        }
        Console.Write(saida);
    }
}
`,
};
