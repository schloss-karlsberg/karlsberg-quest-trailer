#!/usr/bin/env node
// A static server for the game's production build (no dependencies).
//   node scripts/capture/serve.mjs [--port 5391] [--dir ../kq-intro-ref/dist]
// Refuses to start when the port is taken; never kills anything. Stop it with Ctrl+C.
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = resolve(opt("dir", join(process.env.KQ_REF ?? join(ROOT, "../kq-intro-ref"), "dist")));
const PORT = Number(opt("port", 5391));
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".wasm": "application/wasm", ".glb": "model/gltf-binary", ".bin": "application/octet-stream",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml",
  ".ktx2": "image/ktx2", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".m4a": "audio/mp4",
  ".webm": "audio/webm", ".f32": "application/octet-stream", ".ico": "image/x-icon",
};
if (!existsSync(join(DIR, "index.html"))) {
  console.error(`No build in ${DIR}. Run: pnpm install && pnpm build (in the game checkout)`);
  process.exit(2);
}
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  let file = join(DIR, path);
  if (!file.startsWith(DIR)) return res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) return res.writeHead(404).end("not found");
  const size = statSync(file).size;
  const head = { "content-type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream", "cache-control": "no-store", "accept-ranges": "bytes" };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    res.writeHead(206, { ...head, "content-range": `bytes ${start}-${end}/${size}`, "content-length": end - start + 1 });
    return createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...head, "content-length": size });
  createReadStream(file).pipe(res);
});
server.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? `Port ${PORT} is in use: pick another with --port (and set KQ_URL).` : e.message);
  process.exit(2);
});
server.listen(PORT, "127.0.0.1", () => console.log(`serving ${DIR} at http://127.0.0.1:${PORT}/`));
