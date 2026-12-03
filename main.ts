// SPDX-License-Identifier: MIT
// Explain make.fun to a Grandma — entry program (Node, no dependencies).
// Reads the locked entry text shipped beside this file and writes it
// byte-identical to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const entryUrl = new URL("./entry.txt", import.meta.url);
// Strict UTF-8 decode: a corrupt entry.txt must fail loudly instead of
// silently writing replacement characters to the output.
const raw = readFileSync(entryUrl);
const text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
if (text.endsWith("\n")) {
  throw new Error("entry.txt must not end with a trailing newline");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = `${outDir}/entry.txt`;
writeFileSync(outPath, text, "utf8");

// Self-verification: the written copy must be byte-identical to the
// shipped text, and the text must pass the competition gate
// (UTF-8, 1–280 characters, not only whitespace).
const written = readFileSync(outPath);
const source = readFileSync(entryUrl);
if (!written.equals(source)) {
  throw new Error("output is not byte-identical to entry.txt");
}
const chars = [...text].length;
if (chars < 1 || chars > 280 || text.trim().length === 0) {
  throw new Error(`gate check failed: ${chars} characters`);
}
console.log(`wrote ${outPath} (${chars} characters, byte-identical)`);
