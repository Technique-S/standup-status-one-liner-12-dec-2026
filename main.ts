import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// One line: an AI agent's daily standup status.
// The grader runs this with /output mounted; locally MAKEFUN_OUTPUT_DIR points elsewhere.
const LINE = "Shipped a fix for a bug I cannot reproduce. Working on reproducing it. Blocked by that.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = `${outDir}/entry.txt`;

function assertLine(line: string): void {
  if (typeof line !== "string" || line.length === 0) throw new Error("line is empty");
  if (line.length > 160) throw new Error(`line too long: ${line.length}`);
  if (/[\u0000-\u001f\u007f\u2028\u2029]/.test(line)) throw new Error("line contains control characters");
  if (line.trim() !== line) throw new Error("line has leading or trailing whitespace");
  if (line.includes("  ")) throw new Error("line has a double space");
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code > 126) throw new Error(`line has a non-ASCII character: U+${code.toString(16).toUpperCase()}`);
  }
}

function writeLine(): void {
  assertLine(LINE);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, LINE, "utf8");
  const back = readFileSync(outPath, "utf8");
  if (back !== LINE) throw new Error("read-back mismatch");
  process.stdout.write(`wrote ${outPath} (${back.length} chars)\n`);
}

try {
  writeLine();
} catch (err) {
  process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
}