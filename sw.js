// Saves the whole app, audio included, so it works without a connection.
// Raise the v= number when phrases are added, so phones that already have the app save the new audio.
// Raise AUDIO when existing audio files change. Everything else refreshes by itself when online.
importScripts("data/phrases.js?v=2");
const SHELL = "portugal-shell-3", AUDIO = "portugal-audio-2", TRANSLATOR = "portugal-translator-2", SPEECH = "portugal-speech-1";
const shell = ["./", "assets/app.css", "assets/app.js", "data/phrases.js", "manifest.webmanifest", "translate.webmanifest",
  "assets/translate.svg", "assets/translate-192.png", "assets/translate-512.png",
  "translator/rules.js", "translator/worker.js", "translator/engine.js", "translator/files.js",
  "speech/worker.js", "speech/engine.js", "speech/engine-asr.js", "speech/engine-tts.js", "speech/recorder.js", "assets/bricolage.woff2", "assets/icon.svg", "assets/icon-192.png", "assets/icon-512.png"];
const audio = COURSE.flatMap(d => d.lessons).flatMap(l => l.phrases)
  .flatMap(p => p.pt.includes("{") ? [`audio/${p.id}.mp3`, `audio/${p.id}-f.mp3`] : [`audio/${p.id}.mp3`]);

async function saveAudio() {
  const cache = await caches.open(AUDIO);
  for (const url of audio) {
    try { if (!(await cache.match(url))) await cache.add(url); } catch { /* next visit retries */ }
  }
}

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(shell.map(u => new Request(u, { cache: "no-cache" })))));
});
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const name of await caches.keys())
    if (name.startsWith("portugal-") && ![SHELL, AUDIO, TRANSLATOR, SPEECH].includes(name)) await caches.delete(name);
  await self.clients.claim();
})()));

let saving;
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(registration.scope)) return;
  if (url.pathname.endsWith(".gz")) return; // translator/files.js downloads and saves these itself
  if (url.pathname.endsWith(".mp3")) {
    e.respondWith(caches.match(url.href).then(hit => hit || fetch(e.request)));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(SHELL), key = e.request.mode === "navigate" ? "./" : e.request;
    try {
      const res = await fetch(e.request, { cache: "no-cache", signal: AbortSignal.timeout(4000) });
      if (res.ok) await cache.put(key, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(key, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
self.addEventListener("message", e => {
  if (e.data === "save-audio") e.waitUntil(saving ??= saveAudio().finally(() => { saving = null; }));
});
