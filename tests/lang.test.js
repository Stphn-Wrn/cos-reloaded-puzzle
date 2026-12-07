import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function load(lang) {
  return JSON.parse(readFileSync(new URL(`../lang/${lang}.json`, import.meta.url), "utf8"));
}

function keys(node, prefix = "") {
  return Object.entries(node).flatMap(([key, value]) => {
    const path = `${prefix}${key}`;
    if (typeof value === "object") {
      return keys(value, `${path}.`);
    }
    return [path];
  });
}

test("le français et l'anglais ont exactement les mêmes clés", () => {
  const fr = keys(load("fr")).sort();
  const en = keys(load("en")).sort();

  assert.deepEqual(fr.filter((key) => !en.includes(key)), []);
  assert.deepEqual(en.filter((key) => !fr.includes(key)), []);
});
