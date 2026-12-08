import http from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { readFileSync } from "node:fs";
const root = resolve("dist"),
  mime = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json",
    ".css": "text/css",
    ".xml": "application/xml",
    ".txt": "text/plain; charset=utf-8",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".zip": "application/zip",
    ".jpg": "image/jpeg",
    ".md": "text/plain; charset=utf-8",
  };
const headers = JSON.parse(readFileSync("vercel.json", "utf8")).headers[0]
  .headers;
const server = http.createServer(async (req, res) => {
  try {
    if (!["GET", "HEAD"].includes(req.method || "")) {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const pathname = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    let file = resolve(root, "." + pathname);
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    let info = await stat(file).catch(() => null);
    if (info?.isDirectory()) {
      file = resolve(file, "index.html");
      info = await stat(file).catch(() => null);
    }
    if (!info?.isFile()) {
      file = resolve(root, "404.html");
      info = await stat(file);
      res.statusCode = 404;
    }
    const type = mime[extname(file)] || "application/octet-stream";
    res.setHeader("Content-Type", type);
    headers.forEach((h) => res.setHeader(h.key, h.value));
    res.setHeader(
      "Cache-Control",
      pathname.startsWith("/assets/")
        ? "public,max-age=31536000,immutable"
        : "no-cache",
    );
    const tag = '"' + info.size + "-" + Math.trunc(info.mtimeMs) + '"';
    res.setHeader("ETag", tag);
    if (req.headers["if-none-match"] === tag) {
      res.writeHead(304).end();
      return;
    }
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = createReadStream(file);
    if (
      /text|javascript|json|xml/.test(type) &&
      req.headers["accept-encoding"]?.includes("gzip")
    ) {
      res.setHeader("Vary", "Accept-Encoding");
      res.setHeader("Content-Encoding", "gzip");
      await pipeline(stream, createGzip(), res);
    } else await pipeline(stream, res);
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
});
server.listen(Number(process.env.PORT || 3000), "0.0.0.0", () =>
  console.log("Vértice disponível na porta", server.address().port),
);
