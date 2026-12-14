import assert from "node:assert/strict";
import test from "node:test";
import { rankDocuments } from "../src/utils/noteSearch.js";

test("ranks relevant older notes above unrelated recent notes", () => {
  const documents = [
    {
      id: "recent",
      title: "Weekend plans",
      body: "We should visit the museum next weekend.",
      updatedAt: new Date("2026-01-01"),
    },
    {
      id: "older",
      title: "Binary search",
      body: "Binary search halves the sorted list at each step.",
      updatedAt: new Date("2024-01-01"),
    },
  ];

  const results = rankDocuments(documents, "What did I write about binary search?");

  assert.equal(results[0].id, "older");
});

test("matches complete words rather than substrings", () => {
  const documents = [
    {
      id: "unrelated",
      title: "Party notes",
      body: "A celebration with friends.",
      updatedAt: new Date("2026-01-01"),
    },
  ];

  assert.deepEqual(rankDocuments(documents, "art"), []);
});

test("matches common plural and tense variations", () => {
  const documents = [
    {
      id: "idea",
      title: "Idea",
      body: "Tag this for later.",
      updatedAt: new Date("2026-01-01"),
    },
  ];

  const results = rankDocuments(documents, "Which ideas have I tagged for later?");

  assert.equal(results[0].id, "idea");
});

test("keeps a relevant excerpt when its match occurs late in a long note", () => {
  const body = `${"unrelated ".repeat(600)}A rare keyword appears here.`;
  const [result] = rankDocuments(
    [{ id: "long", title: "Long note", body, updatedAt: new Date() }],
    "rare keyword"
  );

  assert.ok(result.excerpt.includes("rare keyword"));
  assert.ok(result.excerpt.length <= 4002);
});
