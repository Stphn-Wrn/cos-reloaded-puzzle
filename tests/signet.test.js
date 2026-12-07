import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { signetSvg } from "../tools/build-signet.js";

test("l'image de la chevalière correspond au tracé de la porte (sinon : node tools/build-signet.js)", () => {
  const onDisk = readFileSync(new URL("../assets/chevaliere.svg", import.meta.url), "utf8");

  assert.equal(onDisk, signetSvg());
});
