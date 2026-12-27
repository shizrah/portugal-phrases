// Shared by the workers: downloads large files once, keeps the compressed copies for offline use, and unpacks them.
// sizes: { "file.gz": bytes }. Raise the number in the cache name when a file changes, there and in sw.js.
self.downloader = (cacheName, sizes, onprogress) => {
  const total = Object.values(sizes).reduce((a, b) => a + b), got = {};
  const saved = async name => {
    const cache = await caches.open(cacheName), url = new URL(name, location).href, hit = await cache.match(url);
    if (hit) {
      const blob = await hit.blob();
      if (blob.size === sizes[name]) { got[name] = blob.size; return blob; }
    }
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${name}: ${res.status}`);
    const parts = [], reader = res.body.getReader();
    got[name] = 0;
    for (let r; !(r = await reader.read()).done;) {
      parts.push(r.value);
      got[name] += r.value.length;
      onprogress(Math.min(1, Object.values(got).reduce((a, b) => a + b) / total));
    }
    const blob = new Blob(parts);
    if (blob.size !== sizes[name]) throw new Error(`${name} arrived incomplete`);
    await cache.put(url, new Response(blob));
    return blob;
  };
  return {
    save: async () => { for (const name of Object.keys(sizes)) await saved(name); },
    // Several names are parts of one compressed file.
    unpack: async (...names) => {
      const parts = [];
      for (const name of names) parts.push(await saved(name));
      return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    }
  };
};
