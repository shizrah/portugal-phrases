// Speech on the phone itself: a Portugal voice, and recognition of Portuguese and English. Nothing is sent anywhere.
// The page starts one of these for each: the voice, Portuguese and English. That way it can close one to free memory.
// Messages in: { id, task: "saved" | "save" }, { id, task: "load", lang }, { id, task: "speak", text, rate } or { id, task: "hear", lang, samples, sampleRate }
// Messages out: { progress } while downloading, then { id, result } or { id, error }
importScripts("../translator/files.js", "engine.js", "engine-asr.js", "engine-tts.js");
(() => {
"use strict";
const createEngine = self.Module, CACHE = "portugal-speech-1"; // raise the number when a .gz file changes, here, in sw.js and in app.js
const SIZES = {
  "engine.wasm.gz": 4244527,
  "pt-voice.gz": 13432452,
  "voice-tokens.gz": 635,
  "espeak-intonations.gz": 580,
  "espeak-lang.gz": 93,
  "espeak-phondata.gz": 289379,
  "espeak-phonindex.gz": 16057,
  "espeak-phontab.gz": 21814,
  "espeak-pt_dict.gz": 35040,
  "pt-ears-0.gz": 40000000,
  "pt-ears-1.gz": 40000000,
  "pt-ears-2.gz": 19981070,
  "pt-tokens.gz": 525,
  "en-encoder.gz": 6077260,
  "en-decoder.gz": 22560836,
  "en-tokens.gz": 227443
};
const files = downloader(CACHE, SIZES, progress => postMessage({ progress }));

const ready = {};
const once = (name, make) => ready[name] ??= make().catch(e => { delete ready[name]; throw e; });
const engine = () => once("engine", async () => {
  const wasm = {};
  wasm.wasmBinary = await files.unpack("engine.wasm.gz");
  wasm.print = wasm.printErr = () => {};
  await createEngine(wasm);
  return wasm;
});

// Models are read from the engine's own file system, then removed from it to free the memory.
async function withFiles(list, make) {
  const wasm = await engine();
  for (const [path, names] of Object.entries(list)) {
    wasm.FS.mkdirTree(path.slice(0, path.lastIndexOf("/")));
    wasm.FS.writeFile(path, new Uint8Array(await files.unpack(...names)), { canOwn: true });
  }
  try { return make(wasm); } finally { for (const path of Object.keys(list)) if (!path.startsWith("/espeak")) wasm.FS.unlink(path); }
}
const voice = () => once("voice", () => withFiles({
  "/voice/model.onnx": ["pt-voice.gz"], "/voice/tokens.txt": ["voice-tokens.gz"], "/espeak/lang/roa/pt": ["espeak-lang.gz"],
  ...Object.fromEntries(["phontab", "phonindex", "phondata", "intonations", "pt_dict"].map(n => ["/espeak/" + n, [`espeak-${n}.gz`]]))
}, wasm => createOfflineTts(wasm, { offlineTtsModelConfig: { numThreads: 1, debug: 0, offlineTtsVitsModelConfig: {
  model: "/voice/model.onnx", tokens: "/voice/tokens.txt", dataDir: "/espeak", noiseScale: .4, noiseScaleW: .4, lengthScale: 1 } } })));
const ears = {
  pt: () => once("pt", () => withFiles({ "/pt/model.onnx": ["pt-ears-0.gz", "pt-ears-1.gz", "pt-ears-2.gz"], "/pt/tokens.txt": ["pt-tokens.gz"] },
    wasm => new OfflineRecognizer({ modelConfig: { nemoCtc: { model: "/pt/model.onnx" }, tokens: "/pt/tokens.txt", numThreads: 1, debug: 0 } }, wasm))),
  en: () => once("en", () => withFiles({ "/en/encoder.ort": ["en-encoder.gz"], "/en/decoder.ort": ["en-decoder.gz"], "/en/tokens.txt": ["en-tokens.gz"] },
    wasm => new OfflineRecognizer({ modelConfig: { moonshine: { encoder: "/en/encoder.ort", mergedDecoder: "/en/decoder.ort" }, tokens: "/en/tokens.txt", numThreads: 1, debug: 0 } }, wasm)))
};

const tasks = {
  saved: () => files.saved(),
  save: () => files.save(),
  async load({ lang }) { await (lang ? ears[lang]() : voice()); },
  async speak({ text, rate }) {
    const audio = (await voice()).generate({ text: /[.?!]$/.test(text) ? text : text + ".", sid: 0, speed: rate });
    return { samples: audio.samples.slice(), sampleRate: audio.sampleRate };
  },
  async hear({ lang, samples, sampleRate }) {
    const recognizer = await ears[lang](), stream = recognizer.createStream();
    try {
      stream.acceptWaveform(sampleRate, samples);
      recognizer.decode(stream);
      return recognizer.getResult(stream).text.trim();
    } finally { stream.free(); }
  }
};
let queue = Promise.resolve();
onmessage = ({ data }) => {
  queue = queue.then(async () => {
    try { postMessage({ id: data.id, result: (await tasks[data.task](data)) ?? true }); }
    catch (e) { postMessage({ id: data.id, error: String(e?.message || e) }); }
  });
};
})();
