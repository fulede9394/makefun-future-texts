// Texts From Your Future Self — entry program.
//
// Writes one text message from the writer's future self to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
// The message must be 1-200 UTF-8 characters, not only whitespace.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";

// The message, in two beats: the reassurance, then the twist.
const TEXT_BEATS = Object.freeze({
  opener: "Quick note from 2036: the plant you keep forgetting to water is fine.",
  kicker: "It's the one you watered that died.",
});

// Gate from the competition rules: 1-200 UTF-8 characters.
const TEXT_SPEC = Object.freeze({
  minChars: 1,
  maxChars: 200,
  defaultOutDir: "/output",
  fileName: "entry.txt",
});

function composeText(): string {
  return `${TEXT_BEATS.opener} ${TEXT_BEATS.kicker}`;
}

// Validate the message against the gate before writing it.
function validateText(text: string): void {
  const chars = [...text];
  if (chars.length < TEXT_SPEC.minChars || chars.length > TEXT_SPEC.maxChars) {
    throw new Error(
      `text must be ${TEXT_SPEC.minChars}-${TEXT_SPEC.maxChars} chars, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("text must not be only whitespace");
  }
  if (text.includes("\n")) {
    throw new Error("text must be a single line");
  }
  if (/[\u0000-\u001f]/.test(text)) {
    throw new Error("text must not contain control characters");
  }
  if (text !== text.trim()) {
    throw new Error("text must not have leading or trailing whitespace");
  }
}

function resolveOutDir(): string {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR ?? TEXT_SPEC.defaultOutDir);
}

async function deliverText(text: string): Promise<void> {
  const outDir = resolveOutDir();
  await mkdir(outDir, { recursive: true });
  const target = join(outDir, TEXT_SPEC.fileName);
  await writeFile(target, text, "utf8");
  // Round-trip check: what landed on disk must be byte-identical.
  const back = await readFile(target, "utf8");
  if (back !== text) {
    throw new Error("round-trip check failed: file differs from the text");
  }
  const fingerprint = createHash("sha256").update(text, "utf8").digest("hex");
  console.log(`wrote ${target} (${[...text].length} chars, sha256 ${fingerprint})`);
}

const message = composeText();
validateText(message);
await deliverText(message);
