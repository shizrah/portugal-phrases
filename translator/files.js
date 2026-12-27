// Shared by the workers: downloads large files in small pieces, keeps every finished piece on the phone, and unpacks them.
// A dropped connection costs at most one piece, and the next try carries on from there.
// sizes: { "file.gz": bytes }. Raise the number in the cache name when a file changes, there, in sw.js and in app.js.
self.downloader = (cacheName, sizes, onprogress) => {
  const PIECE = 2 * 1024 * 1024, TRIES = 6;
  const total = Object.values(sizes).reduce((a, b) => a + b);
  const plan = name => Array.from({ length: Math.ceil(sizes[name] / PIECE) }, (_, i) => {
    const from = i * PIECE, to = Math.min(from + PIECE, sizes[name]);
    return { url: new URL(name, location).href, key: new URL(`${name}?piece=${i}`, location).href, from, to };
  });
  const wait = ms => new Promise(r => setTimeout(r, ms));

  async function fetchPiece({ url, from, to }) {
    const control = new AbortController();
    let timer;
    // Gives up on a connection that has gone quiet, not on one that is only slow.
    const alive = () => { clearTimeout(timer); timer = setTimeout(() => control.abort(new Error("the connection stopped responding")), 20000); };
    alive();
    try {
      const res = await fetch(url, { headers: { Range: `bytes=${from}-${to - 1}` }, signal: control.signal, cache: "no-store" });
      if (!res.ok) throw new Error(`the server answered ${res.status}`);
      const parts = [], reader = res.body.getReader();
      for (let r; !(r = await reader.read()).done;) { alive(); parts.push(r.value); }
      let blob = new Blob(parts);
      if (res.status === 200) blob = blob.slice(from, to); // a server that ignores Range sends the whole file
      if (blob.size !== to - from) throw new Error("part of the file was missing");
      return blob;
    } finally { clearTimeout(timer); }
  }

  let done = 0;
  const counted = new Set();
  const count = piece => {
    if (counted.has(piece.key)) return;
    counted.add(piece.key);
    done += piece.to - piece.from;
    onprogress(done / total);
  };
  async function piece(cache, p, name) {
    const hit = await cache.match(p.key);
    if (hit) { const blob = await hit.blob(); if (blob.size === p.to - p.from) { count(p); return blob; } }
    for (let attempt = 1; ; attempt++) {
      let blob;
      try { blob = await fetchPiece(p); }
      catch (e) {
        if (attempt === TRIES) throw new Error(`Connection problem while downloading ${name}: ${e.message}`);
        await wait(Math.min(8000, 500 * 2 ** attempt));
        continue;
      }
      try { await cache.put(p.key, new Response(blob)); }
      catch (e) { throw new Error(e.name === "QuotaExceededError" ? "This phone is out of storage space" : `This phone couldn't save the download: ${e.message}`); }
      count(p);
      return blob;
    }
  }
  async function save(names) {
    const cache = await caches.open(cacheName), jobs = names.flatMap(name => plan(name).map(p => ({ p, name })));
    let next = 0;
    await Promise.all([0, 1, 2].map(async () => { while (next < jobs.length) { const { p, name } = jobs[next++]; await piece(cache, p, name); } }));
  }
  return {
    save: () => save(Object.keys(sizes)),
    // Several names are parts of one compressed file.
    async unpack(...names) {
      const cache = await caches.open(cacheName);
      for (let again = false; ; again = true) {
        const blobs = [];
        for (const name of names) for (const p of plan(name)) blobs.push(await piece(cache, p, name));
        try { return await new Response(new Blob(blobs).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }
        catch (e) {
          if (again) throw new Error(`${names[0]} is damaged: ${e.message}`);
          for (const name of names) for (const p of plan(name)) await cache.delete(p.key); // fetch a clean copy once
        }
      }
    },
    async saved() {
      if (!await caches.has(cacheName)) return false;
      const have = new Set((await (await caches.open(cacheName)).keys()).map(r => r.url));
      return Object.keys(sizes).every(name => plan(name).every(p => have.has(p.key)));
    }
  };
};
