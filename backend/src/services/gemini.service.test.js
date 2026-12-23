// node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeArticle } from "./gemini.service.js";

process.env.GEMINI_API_KEY = "test";
const ok = () => Response.json({ candidates: [{ content: { parts: [{ text: "hola" }] } }] });

function mockFetch(t, ...replies) {
  const urls = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    urls.push(url);
    return replies.shift()();
  });
  t.mock.method(console, "warn", () => {});
  t.mock.method(console, "error", () => {});
  return urls;
}

test("503 o timeout en el principal: responde el respaldo", async (t) => {
  for (const fail of [
    () => new Response("saturado", { status: 503 }),
    () => { throw new Error("timeout"); },
  ]) {
    const urls = mockFetch(t, fail, ok);
    assert.equal(await summarizeArticle("x"), "hola");
    assert.match(urls[1], /flash-lite/);
    t.mock.restoreAll();
  }
});

test("clave mala: no reintenta", async (t) => {
  const urls = mockFetch(t, () => new Response("no", { status: 401 }));
  await assert.rejects(summarizeArticle("x"), /Gemini no está disponible/);
  assert.equal(urls.length, 1);
});

test("fallan los dos: mensaje genérico", async (t) => {
  const down = () => { throw new Error("detalle interno"); };
  mockFetch(t, down, down);
  await assert.rejects(summarizeArticle("x"), /^Error: Gemini no está disponible/);
});
