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
const stopAudio = () => { request++; player.pause(); };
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
function showBig(p) {
  const d = document.getElementById("show");
  d.replaceChildren(ptText(p), h("div", { style: "display:grid;gap:.75rem" }, h("p", {}, p.en),
    h("button", { className: "btn", onclick: () => play(p) }, svg("i-play"), "Listen"),
    h("button", { className: "btn", onclick: () => d.close() }, "Close")));
  d.showModal();
}

/* ---------- navigation ---------- */
function showDue() {
  const n = due().length, el = document.getElementById("due");
  el.hidden = !n; el.textContent = n; el.setAttribute("aria-label", `${n} due`);
}
function render() {
  const [, page, id] = location.hash.split("/");
  const lesson = page === "lesson" && lessons.find(l => l.id === id);
  stopAudio();
  document.getElementById("show").close();
  document.body.classList.toggle("session", !!lesson);
  document.querySelectorAll("#nav a").forEach(a => {
    if (a.getAttribute("href") === "#/" + (["review", "phrases"].includes(page) ? page : "")) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  showDue();
  if (lesson) return startLesson(lesson);
  const view = page === "review" ? reviewView() : page === "phrases" ? phrasesView() : learnView();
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
