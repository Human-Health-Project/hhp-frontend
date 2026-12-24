// Serves the static export in out/ the way the live site resolves URLs
// (/how-to-help/intern -> out/how-to-help/intern.html). Used by the Playwright tests.
//   npm run build && node scripts/serve-out.mjs   # http://127.0.0.1:4173
import { createReadStream, existsSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";

const ROOT = path.resolve("out");
const PORT = Number(process.env.PORT || 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".xml": "application/xml",
};

if (!existsSync(ROOT)) {
  console.error("out/ not found. Run `npm run build` first.");
  process.exit(1);
}

function resolveFile(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, "");
  const base = path.join(ROOT, clean);
  if (!base.startsWith(ROOT)) return null;
  for (const candidate of [base, `${base}.html`, path.join(base, "index.html")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

http
  .createServer((req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    const file = resolveFile(pathname);
    const status = file ? 200 : 404;
    const body = file || path.join(ROOT, "404.html");
    res.writeHead(status, { "Content-Type": TYPES[path.extname(body)] || "application/octet-stream" });
    createReadStream(body).pipe(res);
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Serving out/ on http://127.0.0.1:${PORT}`));
