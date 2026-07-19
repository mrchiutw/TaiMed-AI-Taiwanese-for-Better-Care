import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("ships the Taiwanese learning experience", async () => {
  const [layout, page, words] = await Promise.all([
    readFile(new URL("app/layout.tsx", root), "utf8"),
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("public/words.tsv", root), "utf8"),
  ]);
  assert.match(layout, /LearningProvider/);
  assert.match(page, /LearningPage/);
  assert.equal(words.trim().split(/\r?\n/).length, 790);
  assert.doesNotMatch(layout, /codex-preview/);
});
