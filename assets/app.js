(() => {
"use strict";
const app = document.getElementById("app");
const KEY = "portugal-phrases";
const HOUR = 36e5;
// Time until a phrase comes back for review, by how many times in a row it was remembered.
const WAIT = [HOUR / 12, 2 * HOUR, 10 * HOUR, 24 * HOUR, 72 * HOUR];

/* ---------- course and saved progress ---------- */
const lessons = COURSE.flatMap(d => d.lessons.map(l => ({ ...l, day: d.day })));
const phrases = lessons.flatMap(l => l.phrases);
const core = lessons.filter(l => l.day).flatMap(l => l.phrases), extra = lessons.filter(l => !l.day).flatMap(l => l.phrases);

let state = { who: "o", seen: {} };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* start fresh */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };

const mine = text => text.replace(/\{(.*?)\|(.*?)\}/g, (_, o, a) => state.who === "a" ? a : o);
const pt = p => mine(p.pt);
const learned = p => p.id in state.seen;
const known = list => list.filter(learned).length;
const score = () => `${known(core)} of ${core.length} phrases` + (known(extra) ? `, plus ${known(extra)} extra` : "");
const due = () => phrases.filter(p => learned(p) && state.seen[p.id].due <= Date.now())
  .sort((a, b) => state.seen[a.id].due - state.seen[b.id].due);
function grade(p, right) {
  const box = right ? Math.min((state.seen[p.id]?.box ?? 0) + 1, WAIT.length - 1) : 0;
  state.seen[p.id] = { box, due: Date.now() + WAIT[box] };
  save();
}

/* ---------- small helpers ---------- */
const shuffle = a => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter(k => k != null && k !== false));
  return el;
}
function svg(id, cls = "icon") {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  if (cls) s.setAttribute("class", cls);
  s.setAttribute("aria-hidden", "true");
  s.setAttribute("viewBox", id === "tile" ? "0 0 40 40" : "0 0 24 24");
  const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
  u.setAttribute("href", "#" + id);
  s.append(u);
  return s;
}
const ptText = (p, tag = "p") => h(tag, { className: "pt", lang: "pt-PT" }, pt(p));

/* ---------- audio ---------- */
const player = new Audio();
const clips = new Map();
let request = 0;
const clipUrl = p => `audio/${p.id}${state.who === "a" && p.pt.includes("{") ? "-f" : ""}.mp3`;
async function play(p, rate = 1) {
  const url = clipUrl(p), mineNow = ++request;
  try {
    // Played from memory so it also works offline in browsers that ask for byte ranges.
    if (!clips.has(url)) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      clips.set(url, URL.createObjectURL(await res.blob()));
    }
    if (mineNow !== request) return;
    player.src = clips.get(url);
    player.defaultPlaybackRate = player.playbackRate = rate;
    await player.play();
  } catch (e) {
    // Autoplay being blocked or a newer clip taking over is normal: the button is still there.
    if (e.name !== "NotAllowedError" && e.name !== "AbortError") console.warn("Audio failed", url, e);
  }
}
const stopAudio = () => { request++; player.pause(); window.speechSynthesis?.cancel(); try { playing?.stop(); } catch { /* not started */ } playing = null; };
const audioButtons = p => h("div", { className: "audio" },
  h("button", { className: "btn", onclick: () => play(p) }, svg("i-play"), "Listen"),
  h("button", { className: "btn", onclick: () => play(p, .7) }, "Slower"));

/* ---------- Learn ---------- */
const tiles = list => h("div", { className: "tiles", ariaHidden: "true" }, list.map(p => learned(p) ? svg("tile", "") : h("i")));

function learnView() {
  const count = known(phrases), next = lessons.find(l => known(l.phrases) < l.phrases.length), ready = due().length;
  const offline = h("p", { className: "muted" }, "Checking whether the audio is saved for offline use…");
  checkOffline(offline);
  const wipe = h("button", { className: "btn", onclick() {
    if (wipe.dataset.sure) { state.seen = {}; save(); render(); scrollTo(0, 0); }
    else { wipe.dataset.sure = 1; wipe.textContent = "Tap again to erase all progress"; }
  } }, "Reset progress");
  const ending = (v, word) => h("label", {}, h("input", { type: "radio", name: "who", checked: state.who === v,
    onchange() { state.who = v; save(); } }), h("span", { lang: "pt-PT" }, word));

  return [
    h("header", { className: "top" },
      h("h1", {}, "Portugal in 3 days"),
      h("p", { className: "muted" }, count ? `Learned: ${score()}. Each one paints a tile.`
        : `${core.length} phrases, in lessons of about 5 minutes. Each phrase you learn paints a tile.`)),
    h("div", { className: "next" },
      ready ? h("a", { className: "btn main", href: "#/review" }, `Review ${ready} phrase${ready > 1 ? "s" : ""}`) : null,
      next ? h("a", { className: "btn" + (ready ? "" : " main"), href: "#/lesson/" + next.id }, `${count ? "Continue" : "Start"}: ${next.title}`) : null),
    COURSE.map(d => h("section", { className: "day" },
      h("h2", {}, d.day ? `Day ${d.day}: ${d.title}` : d.title),
      d.day ? null : h("p", { className: "muted" }, `${extra.length} more common phrases. Skip these until you know the 3-day course.`),
      h("ul", { className: "lessons" }, d.lessons.map(l => h("li", {},
        h("a", { href: "#/lesson/" + l.id },
          h("div", { className: "head" }, h("b", {}, l.title), h("span", {}, `${known(l.phrases)} of ${l.phrases.length}`)),
          tiles(l.phrases))))))),
    h("details", {}, h("summary", {}, "Obrigado or obrigada?"), h("div", {},
      h("p", {}, "A few words change with the speaker. Men traditionally use the -o ending and women the -a ending. Pick the one you want to practise."),
      h("fieldset", { ariaLabel: "Ending to practise" }, ending("o", "obrigado"), ending("a", "obrigada")))),
    h("details", {}, h("summary", {}, "How to read the pronunciation"), h("div", {},
      h("p", {}, "The spellings are rough guides for English speakers. Trust the audio over the spelling."),
      h("p", {}, "CAPITALS mark the stressed part. An apostrophe is a vowel that is almost swallowed, as in d' or s'."),
      h("p", {}, "ng at the end of a syllable means the vowel goes through your nose. Don't pronounce a hard g."),
      h("p", {}, "zh is the sound in the middle of \"measure\"."),
      h("p", {}, "Portugal sounds quite different from Brazil: many vowels nearly vanish, and s often sounds like sh."))),
    h("details", {}, h("summary", {}, "Offline use and progress"), h("div", {}, offline,
      h("p", {}, "To put the app on your home screen, open your browser's menu and choose the option to install it or add it to the home screen."),
      h("p", {}, "Progress is saved only in this browser on this device."),
      h("p", {}, "The voice is computer-generated European Portuguese."), wipe))
  ];
}

async function checkOffline(el) {
  try {
    if (!("caches" in window) || !navigator.serviceWorker) throw 0;
    const want = phrases.flatMap(p => p.pt.includes("{") ? [`audio/${p.id}.mp3`, `audio/${p.id}-f.mp3`] : [`audio/${p.id}.mp3`]);
    for (let i = 0; i < 30; i++) {
      const have = (await Promise.all(want.map(u => caches.match(u)))).filter(Boolean).length;
      if (have === want.length) { el.textContent = "Saved on this device. The app and all its audio work without a connection."; return; }
      el.textContent = `Saving audio for offline use: ${have} of ${want.length}.`;
      await new Promise(r => setTimeout(r, 1000));
      if (!el.isConnected) return;
    }
    el.textContent = "Some audio isn't saved yet. Open the app again while you're online.";
  } catch { el.textContent = "This browser can't save the app for offline use."; }
}

/* ---------- lessons ---------- */
function frame(done, total, body, foot) {
  app.replaceChildren(
    h("div", { className: "bar" }, h("a", { href: "#/", ariaLabel: "Close" }, svg("i-close")),
      h("progress", { max: total, value: done, ariaLabel: "Progress" })),
    h("div", { className: "stage" }, body), ...(foot ? [foot] : []));
  scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

function startLesson(lesson) {
  const fresh = lesson.phrases.filter(p => !learned(p));
  const list = fresh.length ? fresh : lesson.phrases;
  const queue = [];
  for (let i = 0; i < list.length; i += 4) {
    const chunk = list.slice(i, i + 4);
    chunk.forEach(p => queue.push({ kind: "card", p }));
    shuffle(chunk).forEach(p => queue.push({ kind: "listen", p }));
    shuffle(chunk.filter(p => !p.hear)).forEach(p => {
      const words = pt(p).split(" ").length;
      queue.push({ kind: words >= 3 && words <= 7 ? "build" : "pick", p });
    });
  }
  const total = queue.length;
  let done = 0;

  const advance = () => {
    stopAudio();
    const q = queue.shift();
    if (!q) return finish();
    ({ card, listen: choose, pick: choose, build })[q.kind](q);
  };
  const answer = (q, right, tell) => {
    if (right) {
      done++;
      if (q.kind !== "listen" || q.p.hear) { if (!q.missed || !learned(q.p)) grade(q.p, !q.missed); }
    } else queue.splice(Math.min(3, queue.length), 0, { ...q, missed: true });
    play(q.p);
    const next = h("button", { className: "btn main", onclick: advance }, "Next");
    const foot = h("div", { className: "foot " + (right ? "good" : "bad"), role: "status" },
      h("strong", {}, right ? "Correct" : "Not quite"),
      tell ? h("p", { lang: "pt-PT" }, pt(q.p)) : null,
      q.kind === "listen" ? h("p", { lang: "pt-PT" }, pt(q.p)) : null, next);
    app.querySelector(".foot")?.remove();
    app.append(foot);
    app.querySelector("progress").value = done;
    next.focus({ preventScroll: true });
  };

  function card({ p }) {
    frame(done, total, [
      h("h1", {}, p.hear ? "You'll hear this" : "New phrase"),
      h("div", { className: "phrase" }, ptText(p), h("p", { className: "say" }, mine(p.say)), h("p", { className: "en" }, p.en),
        p.note ? h("p", { className: "note" }, mine(p.note)) : null),
      audioButtons(p),
      p.hear ? null : h("p", { className: "muted" }, "Listen, then say it out loud before you go on.")
    ], h("div", { className: "foot" }, h("button", { className: "btn main", onclick() { done++; advance(); } }, "Next")));
    play(p);
  }

  function choose(q) {
    const { p } = q, listen = q.kind === "listen", label = x => listen ? x.en : pt(x);
    const others = shuffle(lesson.phrases.filter(x => x !== p && (listen || !x.hear)));
    const spare = shuffle(phrases.filter(x => !lesson.phrases.includes(x) && !x.hear));
    const options = shuffle([p, ...[...others, ...spare].slice(0, 3)]);
    const buttons = options.map(x => h("button", { className: "opt", lang: listen ? "en" : "pt-PT", onclick() {
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (options[i] === p) { b.classList.add("right"); b.append(h("span", { lang: "en" }, "Correct")); }
      });
      if (x !== p) { this.classList.add("wrong"); this.append(h("span", { lang: "en" }, "Your pick")); }
      answer(q, x === p, false);
    } }, h("span", {}, label(x))));
    const read = h("button", { className: "link", onclick() { read.replaceWith(ptText(p)); } }, "Can't listen now? Read it instead");
    frame(done, total, [
      h("h1", {}, listen ? "What does this mean?" : "How do you say this?"),
      listen ? audioButtons(p) : h("p", { className: "prompt" }, p.en),
      listen ? read : null,
      h("div", { className: "options" }, buttons)
    ]);
    if (listen) play(p);
  }

  function build(q) {
    const { p } = q, want = pt(p).split(" "), have = new Set(want.map(plain));
    const extra = shuffle([...new Set(lesson.phrases.filter(x => x !== p).flatMap(x => pt(x).split(" ")))]
      .filter(w => !have.has(plain(w)) && !/[,.?!]$/.test(w))).slice(0, 2);
    const line = h("div", { className: "line", role: "group", ariaLabel: "Your answer" }), used = [];
    const check = h("button", { className: "btn main", disabled: true, onclick() {
      const right = used.map(u => u.word).join(" ") === want.join(" ");
      app.querySelectorAll(".word").forEach(b => b.disabled = true);
      line.querySelectorAll(".word").forEach(b => b.style.opacity = 1);
      answer(q, right, true);
    } }, "Check");
    const paint = () => {
      line.replaceChildren(...used.map(u => h("button", { className: "word", lang: "pt-PT", onclick() {
        used.splice(used.indexOf(u), 1); u.button.disabled = false; paint();
      } }, u.word)));
      check.disabled = !used.length;
    };
    const bank = h("div", { className: "bank" }, shuffle([...want, ...extra]).map(word => {
      const button = h("button", { className: "word", lang: "pt-PT", onclick() { used.push({ word, button }); button.disabled = true; paint(); } }, word);
      return button;
    }));
    frame(done, total, [h("h1", {}, "Put the words in order"), h("p", { className: "prompt" }, p.en), line, bank],
      h("div", { className: "foot" }, check));
  }

  function finish() {
    const next = lessons.find(l => known(l.phrases) < l.phrases.length);
    frame(1, 1, [
      h("div", { className: "wall", ariaHidden: "true" }, lesson.phrases.map(() => svg("tile", ""))),
      h("p", { className: "prompt" }, `${lesson.title}: done`),
      h("p", {}, `You know ${score()}. These will come back in Review in a couple of hours, which is what makes them stick.`)
    ], h("div", { className: "foot" },
      next ? h("a", { className: "btn main", href: "#/lesson/" + next.id }, `Next: ${next.title}`) : null,
      h("a", { className: "btn" + (next ? "" : " main"), href: "#/" }, "Back to lessons")));
    showDue();
  }
  advance();
}

/* ---------- review ---------- */
function reviewView() {
  const ready = due(), all = phrases.filter(learned);
  if (ready.length) return void startReview(ready.slice(0, 20));
  const soonest = Math.min(...all.map(p => state.seen[p.id].due));
  const when = new Date(soonest), today = when.toDateString() === new Date().toDateString();
  return [
    h("header", { className: "top" }, h("h1", {}, "Review"),
      h("p", { className: "muted" }, all.length
        ? `Nothing is due yet. The next phrases come back ${today ? "at" : "on " + when.toLocaleDateString([], { weekday: "long" }) + " at"} ${when.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.`
        : "Phrases appear here a couple of hours after you learn them. Finish a lesson first.")),
    all.length
      ? h("button", { className: "btn main", onclick: () => startReview(shuffle(all).sort((a, b) => state.seen[a.id].box - state.seen[b.id].box).slice(0, 10)) }, "Practise anyway")
      : h("a", { className: "btn main", href: "#/lesson/" + lessons[0].id }, "Start the first lesson")
  ];
}

function startReview(list) {
  document.body.classList.add("session");
  const queue = shuffle(list).map(p => ({ p })), total = queue.length;
  let done = 0, first = 0;
  const advance = () => {
    stopAudio();
    const q = queue.shift();
    if (!q) return finish();
    const { p } = q;
    const reveal = () => {
      const mark = right => () => {
        if (right) { done++; if (!q.missed) { first++; grade(p, true); } }
        else { grade(p, false); queue.splice(Math.min(3, queue.length), 0, { p, missed: true }); }
        advance();
      };
      frame(done, total, [
        h("h1", {}, p.hear ? "It means" : "Did you say it right?"),
        h("div", { className: "phrase" }, ptText(p), h("p", { className: "say" }, mine(p.say)), h("p", { className: "en" }, p.en)),
        audioButtons(p)
      ], h("div", { className: "foot" }, h("div", { className: "row" },
        h("button", { className: "btn", onclick: mark(false) }, "Missed it"),
        h("button", { className: "btn main", onclick: mark(true) }, "Got it"))));
      play(p);
    };
    frame(done, total, p.hear
      ? [h("h1", {}, "What does this mean?"), ptText(p, "div"), audioButtons(p)]
      : [h("h1", {}, "Say this in Portuguese, out loud"), h("p", { className: "prompt" }, p.en)],
      h("div", { className: "foot" }, h("button", { className: "btn main", onclick: reveal }, "Show answer")));
    if (p.hear) { app.querySelector(".pt").classList.add("prompt"); play(p); }
  };
  const finish = () => {
    const left = due().length;
    frame(1, 1, [h("p", { className: "prompt" }, "Review done"),
      h("p", {}, `You remembered ${first} of ${total} first time. Anything you missed comes back sooner.`)],
      h("div", { className: "foot" },
        left ? h("button", { className: "btn main", onclick: () => startReview(due().slice(0, 20)) }, `Review ${left} more`) : null,
        h("a", { className: "btn" + (left ? "" : " main"), href: "#/" }, "Back to lessons")));
    showDue();
  };
  advance();
}

/* ---------- phrases ---------- */
function phrasesView() {
  const out = h("div");
  const list = query => {
    const q = plain(query.trim());
    const groups = lessons.map(l => ({ l, hits: l.phrases.filter(p => plain(`${pt(p)} ${p.en} ${p.note || ""}`).includes(q)) })).filter(g => g.hits.length);
    out.replaceChildren(...groups.map(({ l, hits }) => h("section", { className: "group" }, h("h2", {}, l.title),
      h("ul", { className: "list" }, hits.map(p => h("li", {},
        h("button", { className: "item", onclick: () => play(p) }, h("span", {}, p.en), ptText(p, "span"), h("span", { className: "say" }, mine(p.say))),
        h("button", { className: "round", ariaLabel: `Show "${p.en}" full screen`, onclick: () => showBig(p) }, svg("i-big"))))))),
      ...(groups.length ? [] : [h("p", { className: "muted" }, "No phrase matches. Try a simpler word, such as \"bill\" or \"train\".")]));
  };
  list("");
  return [
    h("header", { className: "top" }, h("h1", {}, "Phrases"),
      h("p", { className: "muted" }, "Tap a phrase to hear it. Use the corner button to show it to someone in large type.")),
    h("div", { className: "find" }, h("input", { type: "search", placeholder: "Search in English or Portuguese", ariaLabel: "Search phrases", oninput() { list(this.value); } })),
    out
  ];
}
function showBig(p, listen = () => play(p)) {
  const d = document.getElementById("show");
  d.replaceChildren(ptText(p), h("div", { style: "display:grid;gap:.75rem" }, h("p", {}, p.en),
    listen ? h("button", { className: "btn", onclick: listen }, svg("i-play"), "Listen") : null,
    h("button", { className: "btn", onclick: () => d.close() }, "Close")));
  d.showModal();
}

/* ---------- translate ---------- */
const LANG = { en: { code: "en-US", other: "pt" }, pt: { code: "pt-PT", other: "en" } };
const TALK = "portugal-translations";
let talk = [];
try { talk = JSON.parse(localStorage.getItem(TALK)) || []; } catch { /* start fresh */ }
const saveTalk = () => { try { localStorage.setItem(TALK, JSON.stringify(talk)); } catch { /* private mode */ } };

// A worker that answers requests. Translation and speech each have one, so the page stays responsive.
function background(url) {
  let worker, serial = 0, onprogress;
  const waiting = new Map();
  const start = () => {
    const mine = worker = new Worker(url);
    mine.onerror = e => {
      for (const { reject } of waiting.values()) reject(new Error(e.message || `${url} could not start`));
      waiting.clear(); mine.terminate();
      if (worker === mine) worker = null;
    };
    mine.onmessage = ({ data }) => {
      if ("progress" in data) return onprogress?.(data.progress);
      const w = waiting.get(data.id);
      waiting.delete(data.id);
      if (data.error) w.reject(new Error(data.error)); else w.resolve(data.result);
    };
  };
  return {
    ask: (task, data, progress) => new Promise((resolve, reject) => {
      if (progress) onprogress = progress;
      if (!worker) start();
      waiting.set(++serial, { resolve, reject });
      worker.postMessage({ id: serial, task, ...data });
    }),
    // An engine that failed can't be started again in the same worker.
    reset() {
      worker?.terminate(); worker = null;
      for (const { reject } of waiting.values()) reject(new Error("stopped"));
      waiting.clear();
    }
  };
}
const engine = background("translator/worker.js");
const speech = background("speech/worker.js"); // the voice from Portugal
const ear = { en: background("speech/worker.js"), pt: background("speech/worker.js") };
// Each part needs a few hundred MB while it is open, so most phones keep only the language that is needed next.
const roomy = navigator.deviceMemory >= 8;
function openEar(lang) {
  if (!roomy) ear[LANG[lang].other].reset();
  return ear[lang].ask("load", { lang });
}
let speechReady = false; // the app's own voice and recognition are on this phone

// The course's own phrases were checked and recorded, so they win over the translation model.
const checked = { en: new Map(), pt: new Map() };
for (const p of phrases) {
  if (!p.hear) checked.en.set(Rules.key(p.en), p);
  for (const form of [p.pt.replace(/\{(.*?)\|.*?\}/g, "$1"), p.pt.replace(/\{.*?\|(.*?)\}/g, "$1")]) checked.pt.set(Rules.key(form), p);
}
async function translate(text, from) {
  const p = checked[from].get(Rules.key(text));
  if (p) return from === "en" ? { text: pt(p), phrase: p.id } : { text: p.en };
  return engine.ask("translate", { text, from });
}

/* Speaking. Only ever a voice from Portugal: a Brazilian one is never used in its place. */
const synth = window.speechSynthesis;
const voiceFor = lang => {
  const all = synth?.getVoices() || [], fits = re => all.filter(v => re.test(v.lang));
  return lang === "pt" ? fits(/^pt[-_]PT/i)[0] : fits(/^en[-_]US/i)[0] || fits(/^en/i)[0];
};
synth?.getVoices(); // starts loading the list, which arrives later
let silent = () => {}; // called when the phone's voice fails, set by the Translate page
function speakWithPhone(turn, rate) {
  const lang = LANG[turn.from].other, busy = synth?.speaking || synth?.pending;
  stopAudio();
  const voice = voiceFor(lang);
  if (!voice) return;
  const mineNow = request;
  const start = again => {
    if (mineNow !== request) return; // something else has started since
    const u = speak.now = new SpeechSynthesisUtterance(turn.to); // kept, or Chrome can drop it before it is spoken
    let settled = false;
    const failed = () => {
      if (settled || mineNow !== request) return;
      settled = true;
      if (again) { synth.cancel(); setTimeout(start, 300, false); } else silent(lang);
    };
    u.voice = voice; u.lang = voice.lang.replace("_", "-"); u.rate = rate;
    u.onstart = u.onend = () => { settled = true; };
    u.onerror = failed;
    setTimeout(failed, 5000);
    synth.speak(u);
  };
  // Android can swallow speech that starts right after a cancel.
  if (busy) setTimeout(start, 200, true); else start(true);
}

/* The app's own voice from Portugal. */
let sound = null; // one audio output, opened by a tap because Chrome blocks sound before one
const openSound = () => { sound ??= new AudioContext(); if (sound.state !== "running") sound.resume().catch(() => {}); return sound; };
addEventListener("click", () => { if (document.querySelector(".talk")) openSound(); }, true);
const spoken = new Map();
let playing = null;
async function speakWithApp(text, rate) {
  stopAudio();
  const mineNow = request, id = rate + text;
  if (!spoken.has(id)) spoken.set(id, speech.ask("speak", { text, rate: .9 * rate }).catch(e => { spoken.delete(id); throw e; }));
  if (spoken.size > 20) spoken.delete(spoken.keys().next().value);
  const { samples, sampleRate } = await spoken.get(id);
  if (mineNow !== request) return;
  const out = openSound(), buffer = out.createBuffer(1, samples.length, sampleRate), source = out.createBufferSource();
  buffer.copyToChannel(samples, 0);
  source.buffer = buffer;
  source.connect(out.destination);
  playing = source;
  source.start();
}
async function speak(turn, rate = 1) {
  const p = turn.phrase && phrases.find(x => x.id === turn.phrase);
  if (p && turn.to === pt(p)) { stopAudio(); return play(p, rate); }
  if (turn.from === "en" && speechReady) {
    try { return await speakWithApp(turn.to, rate); } catch (e) { console.warn("The app's voice failed", e); }
  }
  speakWithPhone(turn, rate);
}

/* Listening inside the app: records the microphone, then recognises the words on this phone. */
const MIC_TROUBLE = { NotAllowedError: "not-allowed", SecurityError: "not-allowed", NotFoundError: "audio-capture", NotReadableError: "mic-busy" };
function record(from, { onText, onEnd, onLevel }) {
  let stream, context, stopped = false, chunks = [], length = 0, floor = 1, voiced = 0, quiet = 0;
  const close = () => { stream?.getTracks().forEach(t => t.stop()); context?.close().catch(() => {}); };
  const end = (heard, problem) => { close(); if (listening === session) { listening = null; onEnd(heard, problem); } };
  const session = {
    abort() { stopped = true; close(); },
    async finish() {
      if (stopped) return;
      stopped = true;
      const sampleRate = context?.sampleRate;
      close(); // before speaking: with the microphone open, Android plays sound as if on a call
      if (length < (sampleRate || 48000) * .3) return end("", "");
      const samples = new Float32Array(length);
      let at = 0, peak = 0;
      for (const c of chunks) { samples.set(c, at); at += c.length; }
      for (const s of samples) peak = Math.max(peak, Math.abs(s));
      if (peak < .002) return end("", "silent-mic");
      for (let i = 0; i < samples.length; i++) samples[i] *= Math.min(20, .8 / peak); // someone speaking from further away
      onText(from === "en" ? "Working out what you said…" : "Working out what they said…");
      try { end(await ear[from].ask("hear", { lang: from, samples, sampleRate }), ""); }
      catch (e) { ear[from].reset(); return end("", e.message); }
      openEar(LANG[from].other).catch(() => {}); // most likely to speak next
    }
  };
  listening = session;
  openEar(from).catch(() => {}); // a failure shows up when it is asked to hear
  (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (stopped) return close();
      context = new AudioContext();
      await context.audioWorklet.addModule("speech/recorder.js");
      if (stopped) return close();
      const node = new AudioWorkletNode(context, "recorder", { numberOfOutputs: 0 });
      let level = 0, count = 0;
      node.port.onmessage = ({ data }) => {
        if (stopped) return;
        chunks.push(data); length += data.length;
        for (const s of data) level += s * s;
        count += data.length;
        const step = count / context.sampleRate;
        if (step < .05) return;
        const loud = Math.sqrt(level / count);
        level = count = 0;
        onLevel(Math.min(1, loud * 8));
        floor = Math.min(floor * 1.01, Math.max(loud, .001)); // follows the background noise
        if (loud > Math.max(.008, floor * 3)) { voiced += step; quiet = 0; } else quiet += step;
        const seconds = length / context.sampleRate;
        // Stops by itself after a pause. In a noisy place it may need a tap.
        if ((voiced > .3 && quiet > 1.6) || seconds > 30 || (voiced <= .3 && seconds > 20)) session.finish();
      };
      context.createMediaStreamSource(stream).connect(node);
      if (context.state !== "running") await context.resume();
      onText(from === "en" ? "Listening…" : "A ouvir…");
    } catch (e) { stopped = true; end("", MIC_TROUBLE[e.name] || `${e.name}: ${e.message}`); }
  })();
}

/* Listening, with Chrome's speech recognition. */
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let listening = null;
// On Android, Chrome hands this to Google's speech service, which works only for languages set up on the phone.
// European Portuguese may be missing there, so other Portuguese is tried for LISTENING only. The text shown and spoken stays European.
const HEARS = { en: ["en-US"], pt: ["pt-PT", "pt-BR", "pt"] };
const hears = { en: 0, pt: 0 }; // which of them worked last
const WAIT_FOR_SPEECH = 20000; // the phone gives up after a few seconds, too short to hand it to someone
function listen(from, { onText, onEnd }) {
  const began = Date.now(), first = hears[from];
  let rec, timer, heard = "", stopping = false, tried = 0;
  const session = {
    finish() { stopping = true; rec.stop(); timer = setTimeout(end, 2500, ""); }, // some phones never report the end
    abort() { rec.abort(); }
  };
  function end(problem) {
    if (listening !== session) return;
    clearTimeout(timer);
    listening = null;
    onEnd(heard.trim(), problem);
  }
  function start() {
    const mine = rec = new Recognition(), at = Date.now();
    let problem = "";
    rec.lang = HEARS[from][(first + tried) % HEARS[from].length];
    rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    rec.onresult = e => {
      const text = [...e.results].map(r => r[0].transcript).join("");
      if (text.trim()) { heard = text; onText(heard); } // a last, empty result must not wipe out the words
    };
    rec.onerror = e => { problem = e.error; };
    rec.onend = () => {
      if (listening !== session || mine !== rec) return;
      if (heard) hears[from] = (first + tried) % HEARS[from].length;
      if (heard || stopping) return end(problem);
      if (problem === "language-not-supported" && ++tried < HEARS[from].length) return setTimeout(resume, 150);
      // Nothing said yet: keep listening. A session that ends at once is a fault, not a pause.
      if ((!problem || problem === "no-speech") && Date.now() - at > 1000 && Date.now() - began < WAIT_FOR_SPEECH) return setTimeout(resume, 150);
      end(problem);
    };
    rec.start();
  }
  function resume() {
    if (listening !== session) return;
    if (stopping) return end("");
    try { start(); } catch (e) { end(e.message); }
  }
  listening = session;
  start();
}
const stopListening = () => { const session = listening; listening = null; session?.abort(); };

const TROUBLE = {
  "not-allowed": "Chrome isn't allowed to use the microphone. Tap the icon beside the web address, open Permissions and allow the microphone.",
  "service-not-allowed": "Speech recognition is turned off on this phone. Type below instead, or use the microphone on your keyboard.",
  "audio-capture": "No microphone was found. Type below instead.",
  "mic-busy": "Another app is using the microphone. Close it and try again.",
  "silent-mic": "The microphone gave no sound. Check that Chrome is allowed to use it in your phone's settings, and that microphone access isn't turned off.",
  "network": "Speech recognition needs a connection. Type below instead: translation still works offline.",
  "language-not-supported": "This phone's speech service isn't set up for that language."
};

/* The translator's own home screen icon. Chrome offers to install it only at ?app=translate, and may not offer at all. */
const isTranslator = new URLSearchParams(location.search).get("app") === "translate";
let installer = null;
const installBox = h("div", { className: "install" });
function paintInstall() {
  const standalone = matchMedia("(display-mode: standalone)").matches;
  installBox.replaceChildren(...(standalone ? [] : !isTranslator
    ? [h("a", { className: "btn", href: "?app=translate#/translate" }, "Get a home screen icon")]
    : installer ? [h("button", { className: "btn", async onclick() { const ask = installer; installer = null; await ask.prompt(); paintInstall(); } }, "Add icon to home screen")]
      : [h("p", { className: "muted" }, "For a home screen icon, open Chrome's menu (three dots) and choose Add to Home screen.")]));
}
addEventListener("beforeinstallprompt", e => { if (isTranslator) { e.preventDefault(); installer = e; paintInstall(); } });
addEventListener("appinstalled", () => { if (isTranslator) installBox.replaceChildren(h("p", { className: "muted" }, "Added. Look for Translator on your home screen or in your app list.")); });

/* Downloads. The two parts are separate, so translating typed text works as soon as the first one is in. */
const MB = { engine: 53, speech: 147 };
const inAppBrowser = /; wv\)/.test(navigator.userAgent);
const openInChrome = () => h("a", { className: "btn", href: `intent://${location.host}${location.pathname}?app=translate#Intent;scheme=https;package=com.android.chrome;end` }, "Open in Chrome");
async function download(part, onprogress) {
  if (!("caches" in window) || !window.DecompressionStream) throw new Error("This browser is too old. Update Chrome in the Play Store.");
  let lock;
  // The download stops when the screen turns off, so keep it on.
  try { lock = await navigator.wakeLock?.request("screen"); } catch { /* optional */ }
  navigator.storage?.persist?.().catch(() => {});
  try { await part.ask("save", {}, onprogress); part.reset(); } finally { lock?.release().catch(() => {}); }
}
function downloadBox({ part, label, intro, done }) {
  const bar = h("progress", { max: 1, value: 0, hidden: true, ariaLabel: "Download progress" }), note = h("p", { role: "status" });
  const go = h("button", { className: "btn main", async onclick() {
    const text = x => `Downloading ${Math.floor(x * 100)}%`;
    go.disabled = true; bar.hidden = false; go.textContent = text(0);
    note.textContent = "Keep this page open. If it's interrupted, it carries on from where it stopped.";
    try { await download(part, x => { bar.value = x; go.textContent = text(x); }); }
    catch (e) {
      console.warn("Download failed", e);
      go.disabled = false; go.textContent = "Carry on downloading";
      note.textContent = `Stopped: ${e.message}. What has arrived so far is kept.`;
      return;
    }
    done();
  } }, label);
  return Object.assign(h("div", { className: "setup" }, h("p", {}, intro), go, h("div", { className: "bar" }, bar), note), { start: () => go.click() });
}

function translateView() {
  const box = h("div");
  paintInstall();
  const show = start => { if (box.isConnected) box.replaceChildren(...talkView(start)); };
  const setup = () => [downloadBox({ part: engine, label: `Download (${MB.engine + MB.speech} MB)`, done: () => show(true),
    intro: "Everything runs on your phone, so there is no account and, once it is downloaded, nothing you say is sent anywhere. It downloads once, best on Wi-Fi. You can type to translate after the first quarter." }), checkBox()];
  engine.ask("saved").then(saved => saved ? show(false) : box.replaceChildren(...setup()),
    e => box.replaceChildren(h("p", { className: "status" }, `The translator can't start in this browser: ${e.message}`), openInChrome()));
  return [h("header", { className: "top" }, h("h1", {}, "Translate"),
    h("p", { className: "muted" }, "Speak English and hear it in Portuguese from Portugal. Record the reply and read it in English."), installBox),
    inAppBrowser ? h("div", { className: "setup" }, h("p", {}, "This page is open inside another app, where the microphone and downloads may not work."), openInChrome()) : null, box].filter(Boolean);
}

function talkView(startDownload) {
  engine.ask("load").catch(e => { engine.reset(); say(`The translator couldn't start: ${e.message}`); });
  const extra = h("div");
  const speechSaved = () => {
    speechReady = true;
    extra.replaceChildren();
    help.replaceChildren();
    paint();
    speech.ask("load").then(() => openEar("en")).catch(e => { speechReady = false; speech.reset(); say(`The app's speech couldn't start, so it's using the phone's: ${e.message}`); paint(); });
  };
  speech.ask("saved").catch(() => false).then(saved => {
    if (!now.isConnected) return;
    if (saved) return speechSaved();
    const box = downloadBox({ part: speech, label: `Download speech (${MB.speech} MB)`, done: speechSaved,
      intro: "Typing works now. This last part adds the voice from Portugal and lets the app hear both languages itself." });
    extra.replaceChildren(box);
    if (startDownload) box.start();
  });
  const status = h("p", { className: "status", role: "status" }), meter = h("progress", { max: 1, value: 0, hidden: true, className: "meter", ariaLabel: "Microphone level" });
  const say = text => { status.textContent = text; };
  const now = h("div", { className: "now" }), past = h("div"), help = h("div");
  const input = h("textarea", { rows: 2, placeholder: "Or type here", ariaLabel: "Text to translate", autocapitalize: "sentences" });

  const turnCard = turn => {
    const toPt = turn.from === "en", out = h("p", { className: toPt ? "pt" : "pt reply", lang: toPt ? "pt-PT" : "en" }, turn.to);
    const voice = (toPt && speechReady) || voiceFor(LANG[turn.from].other) || turn.phrase;
    return h("div", { className: "phrase" },
      h("p", { className: "muted", lang: toPt ? "en" : "pt-PT" }, turn.said), out,
      turn.back ? h("p", { className: "note" }, h("span", { className: "muted" }, "Back in English: "), turn.back) : null,
      toPt && Rules.informal(turn.to) ? h("p", { className: "muted" }, "This uses the informal \"you\". Fine with friends, too familiar for strangers.") : null,
      voice ? h("div", { className: "audio" }, h("button", { className: "btn", onclick: () => speak(turn) }, svg("i-play"), "Listen"),
        h("button", { className: "btn", onclick: () => speak(turn, .7) }, "Slower")) : null,
      h("div", { className: "audio" },
        toPt ? h("button", { className: "btn", onclick: () => showBig({ pt: turn.to, en: turn.said }, voice ? () => speak(turn) : null) }, svg("i-big"), "Show") : null,
        h("button", { className: "btn", onclick() { input.value = turn.said; input.dataset.from = turn.from; paintSend(); input.focus(); } }, "Edit")));
  };
  const paint = () => {
    const [last, ...rest] = talk;
    now.replaceChildren(...(last ? [turnCard(last)] : [h("p", { className: "muted" }, "Tap a button below and speak. Try \"Where is the nearest pharmacy?\"")]));
    past.replaceChildren(...(rest.length ? [h("section", { className: "group" }, h("h2", {}, "Earlier"),
      h("ul", { className: "list" }, rest.map(turn => h("li", {}, h("button", { className: "item", onclick: () => {
        talk = [turn, ...talk.filter(t => t !== turn)]; saveTalk(); paint(); scrollTo(0, 0); speak(turn);
      } }, h("span", {}, turn.said), h("span", { className: "pt", lang: turn.from === "en" ? "pt-PT" : "en" }, turn.to))))),
      h("button", { className: "link", onclick() { talk = []; saveTalk(); paint(); } }, "Clear translations"))] : []));
  };
  const run = async (text, from) => {
    if (!text.trim()) return;
    say("Translating…");
    try {
      const { text: to, back, phrase } = await translate(text, from);
      if (!status.isConnected) return;
      const turn = { from, said: text.trim(), to, back, phrase };
      talk = [turn, ...talk].slice(0, 30);
      saveTalk(); paint();
      scrollTo(0, 0);
      say(from === "en" && speechReady && !phrase ? "Preparing the voice…" : "");
      await speak(turn);
      if (status.textContent === "Preparing the voice…") say("");
    } catch (e) { console.warn("Translation failed", e); say(`That didn't translate: ${e.message}`); }
  };

  const mic = (from, label, hint) => {
    const text = h("b", {}, label), button = h("button", { className: "mic " + from, onclick() {
      if (listening) return listening.finish();
      stopAudio();
      say("");
      try {
        (speechReady ? record : listen)(from, {
          onText: t => { say(t); },
          onLevel: x => { meter.value = x; },
          onEnd(heard, problem) {
            meter.hidden = true;
            button.classList.remove("on"); text.textContent = label; other(from).disabled = false;
            if (heard) return run(heard, from);
            say(TROUBLE[problem] || (!problem || problem === "no-speech" ? "No words were recognised. Tap and try again, close to the phone." : `Listening stopped (${problem}). Tap to try again.`));
            if (from === "pt" && !speechReady && problem && problem !== "no-speech" && problem !== "not-allowed") help.replaceChildren(keyboardHelp(input));
          }
        });
        meter.hidden = !speechReady; meter.value = 0;
        button.classList.add("on"); text.textContent = from === "en" ? "Tap when done" : "Toque para parar"; other(from).disabled = true;
        if (!speechReady) say(from === "en" ? "Listening…" : "A ouvir…");
      } catch (e) { stopListening(); say(`The microphone didn't start: ${e.message}`); }
    } }, svg("i-mic"), h("span", {}, text, h("small", {}, hint)));
    if (from === "pt") button.lang = "pt-PT";
    return button;
  };
  const other = from => from === "en" ? portuguese : english;
  const english = mic("en", "Speak English", "you"), portuguese = mic("pt", "Fale português", "them");

  const sendEn = h("button", { className: "btn", onclick: () => send("en") }, "To Portuguese");
  const sendPt = h("button", { className: "btn", onclick: () => send("pt") }, "To English");
  const send = from => { const text = input.value; input.value = ""; delete input.dataset.from; paintSend(); input.blur(); run(text, from); };
  const paintSend = () => { const { from } = input.dataset; sendEn.classList.toggle("main", from === "en"); sendPt.classList.toggle("main", from === "pt"); };

  // Voices load after the page does, and installing one needs no reload.
  synth?.addEventListener?.("voiceschanged", function later() { if (now.isConnected) paint(); else synth.removeEventListener("voiceschanged", later); });
  setTimeout(paint);
  silent = lang => { if (now.isConnected && lang === "pt") help.replaceChildren(voiceHelp("The phone's Portuguese voice didn't start")); };
  return [extra, now, help, h("div", { className: "type" }, input, h("div", { className: "row" }, sendEn, sendPt)), past,
    checkBox(), h("details", {}, h("summary", {}, "About the translator"), h("div", {},
      h("p", {}, "Once both parts are downloaded, listening, translating and the Portuguese voice all happen on your phone, even offline. English replies are read by the phone's own voice."),
      h("p", {}, "Until the speech part is downloaded, the microphone buttons use Chrome's speech service, normally Google's."),
      h("p", {}, "The app stops listening after a pause. Somewhere noisy, tap the button when the person has finished."),
      h("p", {}, "\"Back in English\" shows what the Portuguese says. If it doesn't match what you meant, say it again in a shorter, simpler way."),
      h("p", {}, "It is a machine translation and can be wrong. Don't rely on it for medical or legal matters. The emergency number is 112."))),
    h("div", { className: "talk" }, status, meter, Recognition || navigator.mediaDevices ? h("div", { className: "row" }, english, portuguese)
      : h("p", { className: "muted" }, "This browser can't listen. Open the app in Chrome, or use the microphone on your keyboard."))];
}
/* Tries every part in turn and names the one that fails. */
function checkBox() {
  const list = h("ul", { className: "checks" }), report = [];
  const go = h("button", { className: "btn", async onclick() {
    go.disabled = true; report.length = 0; list.replaceChildren();
    const step = async (name, test) => {
      const line = h("li", {}, `${name}: checking…`);
      list.append(line);
      let text;
      try { text = `✓ ${name}: ${await test()}`; } catch (e) { text = `✗ ${name}: ${e.name && e.name !== "Error" ? e.name + ", " : ""}${e.message}`; }
      line.textContent = text; report.push(text);
    };
    const need = ok => { if (!ok) throw new Error("not downloaded yet"); };
    let clip;
    await step("Browser", async () => { if (inAppBrowser) throw new Error("open inside another app, not in Chrome"); return navigator.userAgent.match(/Chrome\/\d+/)?.[0] || navigator.userAgent; });
    await step("Storage", async () => { const { usage, quota } = await navigator.storage.estimate(); return `${Math.round(usage / 1e6)} MB used, ${Math.round((quota - usage) / 1e6)} MB available`; });
    await step("Translation", async () => { need(await engine.ask("saved")); return (await engine.ask("translate", { text: "The pharmacy is on the left.", from: "en" })).text; });
    await step("Portuguese voice", async () => { need(await speech.ask("saved")); const t = Date.now(); clip = await speech.ask("speak", { text: "A farmácia fica à esquerda.", rate: .9 }); return `made in ${((Date.now() - t) / 1000).toFixed(1)} s`; });
    await step("Hearing Portuguese", async () => { if (!clip) throw new Error("needs the voice"); const t = Date.now(); openEar("pt").catch(() => {}); const words = await ear.pt.ask("hear", { lang: "pt", ...clip }); return `"${words}" in ${((Date.now() - t) / 1000).toFixed(1)} s`; });
    await step("Microphone", async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), label = stream.getAudioTracks()[0]?.label;
      stream.getTracks().forEach(t => t.stop());
      return `allowed${label ? `, ${label}` : ""}`;
    });
    go.disabled = false; go.textContent = "Check again"; copy.hidden = false;
  } }, "Check this phone");
  const copy = h("button", { className: "btn", hidden: true, async onclick() {
    try { await navigator.clipboard.writeText(report.join("\n")); copy.textContent = "Copied"; } catch { copy.textContent = "Couldn't copy. Take a screenshot instead."; }
  } }, "Copy the results");
  return h("details", {}, h("summary", {}, "Something not working?"), h("div", {}, h("p", {}, "This tries each part and shows which one fails. If you hear nothing, also check the media volume."), go, list, copy));
}
const voiceHelp = title => h("details", { open: true }, h("summary", {}, title), h("div", {},
  h("p", {}, "The voice belongs to your phone. Android can list Portuguese before its voice is downloaded, and then stay silent or read it with an English voice."),
  h("p", {}, "To add it, search your phone's Settings for \"text-to-speech\", choose Google's engine, open its settings, then Install voice data, and pick Portuguese (Portugal). The names vary by phone. Then reopen this app.")));
const keyboardHelp = input => h("details", { open: true }, h("summary", {}, "Use your keyboard's microphone instead"), h("div", {},
  h("p", {}, "This works without the app's own Portuguese button:"),
  h("ol", {}, h("li", {}, "In Google's keyboard (Gboard), open its settings, then Languages, and add Portuguese (Portugal). You do this once."),
    h("li", {}, "Tap the text box, switch the keyboard to Portuguese, and tap the keyboard's microphone."),
    h("li", {}, "When they finish speaking, tap To English.")),
  h("button", { className: "btn", onclick() { input.dataset.from = "pt"; input.lang = "pt-PT"; input.focus(); input.scrollIntoView({ block: "center" }); } }, "Open the text box")));

/* ---------- navigation ---------- */
function showDue() {
  const n = due().length, el = document.getElementById("due");
  el.hidden = !n; el.textContent = n; el.setAttribute("aria-label", `${n} due`);
}
function render() {
  const [, page, id] = location.hash.split("/");
  const lesson = page === "lesson" && lessons.find(l => l.id === id);
  stopAudio();
  stopListening();
  document.getElementById("show").close();
  document.body.classList.toggle("session", !!lesson);
  document.querySelectorAll("#nav a").forEach(a => {
    if (a.getAttribute("href") === "#/" + (["review", "phrases", "translate"].includes(page) ? page : "")) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  showDue();
  if (lesson) return startLesson(lesson);
  const view = page === "review" ? reviewView() : page === "phrases" ? phrasesView() : page === "translate" ? translateView() : learnView();
  if (view) { app.replaceChildren(...view.flat().filter(Boolean)); scrollTo(0, 0); }
}
addEventListener("hashchange", render);
render();
if (navigator.serviceWorker) {
  navigator.serviceWorker.register("sw.js").catch(e => console.warn("Offline mode unavailable", e));
  const saveAudio = () => navigator.serviceWorker.ready.then(r => r.active.postMessage("save-audio"));
  saveAudio();
  // After an update, the new worker is the one that knows about newly added audio.
  navigator.serviceWorker.addEventListener("controllerchange", saveAudio);
}
navigator.storage?.persist?.();
})();
