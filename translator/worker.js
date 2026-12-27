// Runs the translation model off the main thread, so the page stays responsive.
// Messages in: { id, task: "load" } or { id, task: "translate", text, from }
// Messages out: { progress } while downloading, then { id, result } or { id, error }
importScripts("rules.js");
(() => { // engine.js fills the global scope with names of its own, such as run()
"use strict";
const CACHE = "portugal-translator-1"; // raise the number when a .gz file changes, here, in sw.js and in app.js
const SIZES = {
  "engine.wasm.gz": 1822309,
  "vocab.spm.gz": 410348,
  "enpt-model.bin.gz": 23340019,
  "enpt-words.bin.gz": 2117608,
  "pten-model.bin.gz": 22700409,
  "pten-words.bin.gz": 2487847
};
const TOTAL = Object.values(SIZES).reduce((a, b) => a + b);
const got = {};

// Downloads a file once, checks that it unpacks, then keeps the compressed copy for offline use.
async function file(name) {
  const cache = await caches.open(CACHE), url = new URL(name, location).href, hit = await cache.match(url);
  let blob;
  if (hit) blob = await hit.blob();
  else {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${name}: ${res.status}`);
    const parts = [], reader = res.body.getReader();
    for (let r; !(r = await reader.read()).done;) {
      parts.push(r.value);
      got[name] = (got[name] || 0) + r.value.length;
      postMessage({ progress: Math.min(1, Object.values(got).reduce((a, b) => a + b) / TOTAL) });
    }
    blob = new Blob(parts);
  }
  got[name] = SIZES[name];
  const bytes = await new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  if (!hit) await cache.put(url, new Response(blob));
  return bytes;
}

// The engine asks for its number-crunching functions by one name and exports them under another.
const GEMM = Object.fromEntries(["prepare_a", "prepare_b", "prepare_b_from_transposed", "prepare_b_from_quantized_transposed",
  "prepare_bias", "multiply_and_add_bias", "select_columns_of_b"].map(n => ["int8_" + n,
  (...args) => Module.asm["int8" + n.split("_").map(w => w[0].toUpperCase() + w.slice(1)).join("") + "Fallback"](...args)]));
const CONFIG = `beam-size: 1
normalize: 1.0
word-penalty: 0
cpu-threads: 0
gemm-precision: int8shiftAlphaAll
skip-cost: true
alignment: soft
quiet: true
quiet-translation: true
max-length-break: 128
mini-batch-words: 1024
workspace: 128
max-length-factor: 2.0
`;

function startEngine(wasm) {
  return new Promise((resolve, reject) => {
    self.Module = {
      instantiateWasm(info, accept) {
        WebAssembly.instantiate(wasm, { ...info, wasm_gemm: GEMM }).then(r => accept(r.instance), reject);
        return {};
      },
      onRuntimeInitialized: () => resolve(),
      onAbort: reject
    };
    importScripts("engine.js");
  });
}

let service, models, loading;
async function load() {
  const [wasm, vocab, ...parts] = await Promise.all(Object.keys(SIZES).map(file));
  await startEngine(wasm);
  const memory = (buffer, align) => {
    const m = new Module.AlignedMemory(buffer.byteLength, align);
    m.getByteArrayView().set(new Int8Array(buffer));
    return m;
  };
  const model = (weights, words) => {
    const vocabs = new Module.AlignedMemoryList();
    vocabs.push_back(memory(vocab, 64));
    return new Module.TranslationModel(CONFIG, memory(weights, 256), memory(words, 64), vocabs, null);
  };
  service = new Module.BlockingService({ cacheSize: 0 });
  models = { en: model(parts[0], parts[1]), pt: model(parts[2], parts[3]) };
}

function run(text, from) {
  const input = new Module.VectorString(), options = new Module.VectorResponseOptions();
  input.push_back(text);
  options.push_back({ alignment: false, html: false, qualityScores: false });
  const out = service.translate(models[from], input, options), result = out.get(0).getTranslatedText();
  input.delete(); options.delete(); out.delete();
  return result;
}

function translate(text, from) {
  if (from === "pt") return { text: run(Rules.prepare(text, "pt"), "pt") };
  const pt = Rules.toEuropean(run(Rules.prepare(text, "en"), "en"));
  // Translated back, so the speaker can see whether the meaning survived.
  return { text: pt, back: run(Rules.prepare(pt, "pt"), "pt") };
}

onmessage = async ({ data: { id, task, text, from } }) => {
  try {
    await (loading ??= load().catch(e => { loading = null; throw e; }));
    postMessage({ id, result: task === "translate" ? translate(text, from) : true });
  } catch (e) {
    postMessage({ id, error: String(e?.message || e) });
  }
};
})();
