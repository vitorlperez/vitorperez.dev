// V13 · cache das imagens (?v=<hash>) e asserção do insumo do retoque. Uso: node --test lib/media.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { mediaUrl } from "./media.ts";
import { computeMediaHashes, renderMediaHashes } from "../scripts/media/media-hashes.mjs";
import { assertInput, EXPECTED } from "../scripts/media/figure-retouch.mjs";

test("lib/media-hashes.ts bate com public/media (rodar scripts/media/media-hashes.mjs depois de regravar mídia)", async () => {
  const onDisk = renderMediaHashes(await computeMediaHashes());
  const committed = await readFile(new URL("./media-hashes.ts", import.meta.url), "utf8");
  assert.equal(committed, onDisk);
});

test("mediaUrl anexa ?v=<hash> e falha alto para arquivo fora do mapa", () => {
  const map = { "a-760.avif": "0123456789" };
  assert.equal(mediaUrl(map, "/media/hero/a-760.avif"), "/media/hero/a-760.avif?v=0123456789");
  assert.throws(() => mediaUrl(map, "/media/hero/a-190.avif"), /não está em lib\/media-hashes\.ts/);
});

test("figure-retouch recusa insumo que não é a foto esperada (2268×4032)", () => {
  const { width: W, height: H } = EXPECTED;
  const ok = { rgb: new Uint8Array(W * H * 3), mask: new Uint8Array(W * H) };
  assert.doesNotThrow(() => assertInput(ok.rgb, ok.mask, W));
  // outra foto (ex.: a 09, de outra dimensão) ou a mesma largura com outra altura
  assert.throws(() => assertInput(new Uint8Array(2000 * 3000 * 3), new Uint8Array(2000 * 3000), 2000), /esperado 2268×4032/);
  assert.throws(() => assertInput(new Uint8Array(W * 4000 * 3), new Uint8Array(W * 4000), W), /esperado 2268×4032/);
  assert.throws(() => assertInput(ok.rgb, new Uint8Array(10), W), /máscara/);
});
