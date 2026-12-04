/*
 * Tiny static server for hosting this keepsake (Railway, Render, Fly, a VPS, anything
 * that runs `npm start`).
 *
 * Why it exists: the page is plain HTML/CSS/JS, but it needs to be served over HTTP
 * (not opened as a file) so the browser gives it WebCrypto and, if you use it, the webcam.
 * No dependencies, no build step.
 *
 *   PORT=8080 npm start
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "0.0.0.0";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

// Only things that belong on the public web. Everything else (tools, README, dotfiles,
// package files) stays private, so a deployment never exposes the project's internals.
const PUBLIC = new Set([
  "index.html", "style.css",
  "lock.js", "animated-ascii.js", "tribute.js", "portrait.js",
  "face-tracking.js", "my-portrait.js",
]);

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    ...headers,
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    send(res, 405, "Method not allowed", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }

  // Health check for the platform.
  if (req.url === "/healthz") {
    send(res, 200, "ok", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://" + (req.headers.host || "localhost")).pathname);
  } catch (_) {
    send(res, 400, "Bad request", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }

  if (pathname === "/" || pathname === "") pathname = "/index.html";

  const name = pathname.replace(/^\/+/, "");
  // No traversal, no dotfiles, no hidden folders, only the public file list.
  if (name.includes("..") || name.startsWith(".") || name.includes("/") || !PUBLIC.has(name)) {
    send(res, 404, "Not found", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }

  const file = path.join(ROOT, name);
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      send(res, 404, "Not found", { "Content-Type": "text/plain; charset=utf-8" });
      return;
    }
    const headers = {
      "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Content-Length": stat.size,
    };
    if (req.method === "HEAD") { send(res, 200, "", headers); return; }
    fs.createReadStream(file)
      .on("error", () => send(res, 500, "Read error", { "Content-Type": "text/plain; charset=utf-8" }))
      .on("open", function () { res.writeHead(200, headers); this.pipe(res); });
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Miss Laiba is live on http://${HOST}:${PORT}`);
});

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
