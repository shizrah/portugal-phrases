// Runs the translation model off the main thread, so the page stays responsive.
// Messages in: { id, task: "saved" | "save" | "load" } or { id, task: "translate", text, from }
// Messages out: { progress } while downloading, then { id, result } or { id, error }
importScripts("rules.js", "files.js");
(() => { // engine.js fills the global scope with names of its own, such as run()
"use strict";
const CACHE = "portugal-translator-2"; // raise the number when a .gz file changes, here, in sw.js and in app.js
const SIZES = {
  "engine.wasm.gz": 1822309,
  "vocab.spm.gz": 410348,
  "enpt-model.bin.gz": 23340019,
  "enpt-words.bin.gz": 2117608,
  "pten-model.bin.gz": 22700409,
  "pten-words.bin.gz": 2487847
};
const files = downloader(CACHE, SIZES, progress => postMessage({ progress }));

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
workspace: 32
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
  const [wasm, vocab, ...parts] = await Promise.all(Object.keys(SIZES).map(name => files.unpack(name)));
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

const ready = () => loading ??= load().catch(e => { loading = null; throw e; });
const tasks = {
  saved: () => files.saved(),
  save: async () => { await files.save(); return true; },
  load: async () => { await ready(); return true; },
  translate: async ({ text, from }) => { await ready(); return translate(text, from); }
};
onmessage = async ({ data }) => {
  try { postMessage({ id: data.id, result: await tasks[data.task](data) }); }
  catch (e) { postMessage({ id: data.id, error: String(e?.message || e) }); }
};
})();
