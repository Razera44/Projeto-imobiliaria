import fs from "node:fs/promises";
import path from "node:path";
import { loadEnv, createServer } from "vite";
const env = { ...loadEnv("production", process.cwd(), ""), ...process.env };
const domain =
  env.SITE_URL ||
  (env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + env.VERCEL_PROJECT_PRODUCTION_URL
    : "");
const base = domain ? new URL(domain).origin : "";
const template = await fs.readFile("dist/index.html", "utf8"),
  items = env.VITE_PROPERTIES_URL
    ? await readCatalog(env.VITE_PROPERTIES_URL)
    : JSON.parse(await fs.readFile("dist/catalogo.json", "utf8"));
async function readCatalog(url) {
  const response = await fetch(new URL(url, base || undefined), {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok)
    throw Error(
      "Falha ao consultar o catálogo durante o build: " + response.status,
    );
  return response.json();
}
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
const { renderPage } = await server.ssrLoadModule("/src/prerender.tsx");
const { getPageMetadata, staticRoutes } = await server.ssrLoadModule(
  "/src/domain/metadata.ts",
);
const indexable = Boolean(base) && env.VITE_INDEXABLE === "true";
const listings = new Map(
  items.map((property) => ["/imoveis/" + property.slug, property]),
);
const routes = [...staticRoutes, ...listings.keys()];
const pages = routes.map((route) => [
  route,
  getPageMetadata(route, base, indexable, listings.get(route)),
]);

const manifest = JSON.parse(
  await fs.readFile("dist/.vite/manifest.json", "utf8"),
);
function routePreload(route) {
  if (route === "/") return "";
  const page = listings.has(route)
    ? "Detail"
    : route === "/comparar"
      ? "Comparison"
      : ["/imoveis", "/comprar", "/alugar", "/favoritos"].includes(route)
        ? "Catalog"
        : "Info";
  const entry = manifest["src/pages/" + page + ".tsx"];
  return (
    '<link rel="modulepreload" crossorigin href="/' + esc(entry.file) + '">'
  );
}

function renderHtml(route, metadata) {
  const tags = Object.entries(metadata.tags)
    .filter(([name]) => name !== "description")
    .map(([name, value]) => {
      const attribute = name.startsWith("og:") ? "property" : "name";
      return `<meta ${attribute}="${name}" content="${esc(value)}">`;
    })
    .join("");
  const canonical = metadata.canonical
    ? `<link rel="canonical" href="${esc(metadata.canonical)}">`
    : "";
  const structured = JSON.stringify(metadata.structured).replaceAll(
    "<",
    "\\u003c",
  );
  return template
    .replace(
      /<title>.*?<\/title>/,
      () => `<title>${esc(metadata.title)}</title>`,
    )
    .replace(
      /<meta\s+name="description"[^>]*>/,
      () =>
        `<meta name="description" content="${esc(metadata.tags.description)}">`,
    )
    .replace(
      "</head>",
      () =>
        routePreload(route) +
        tags +
        canonical +
        `<script type="application/ld+json">${structured}</script></head>`,
    )
    .replace(
      '<div id="root"></div>',
      () => '<div id="root">' + renderPage(route, items) + "</div>",
    );
}

for (const [route, metadata] of pages) {
  let html = renderHtml(route, metadata);
  if (route === "/" || listings.has(route)) {
    const seed = JSON.stringify(items).replaceAll("<", "\\u003c");
    html = html.replace(
      "</body>",
      () =>
        '<script type="application/json" id="initial-catalog">' +
        seed +
        "</script></body>",
    );
  }
  if (route === "/") {
    html = html.replace(
      /<meta\s+name="viewport"[^>]*>/,
      (viewport) =>
        viewport +
        '<link rel="preload" as="image" type="image/avif" imagesrcset="/fotos/2-640.avif 640w, /fotos/2-1200.avif 1200w, /fotos/2-1920.avif 1920w" imagesizes="100vw" fetchpriority="high">',
    );
    const cssLink = html.match(
      /<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/,
    );
    if (cssLink) {
      const css = await fs.readFile(path.join("dist", cssLink[1]), "utf8");
      html = html.replace(cssLink[0], "<style>" + css + "</style>");
    }
  }
  const dir = path.join("dist", route);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, "index.html"), html);
}
await fs.writeFile(
  "dist/404.html",
  renderHtml(
    "/pagina-ausente",
    getPageMetadata("/pagina-ausente", base, false),
  ),
);
await server.close();
await fs.writeFile(
  "dist/robots.txt",
  "User-agent: *\n" +
    (indexable
      ? "Allow: /\nDisallow: /*?\nSitemap: " + base + "/sitemap.xml\n"
      : "Disallow: /\n"),
);
await fs.writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    pages
      .filter(([, metadata]) => metadata.index)
      .map(
        ([, metadata]) =>
          "<url><loc>" + esc(metadata.canonical) + "</loc></url>",
      )
      .join("") +
    "</urlset>",
);
console.log("HTML estático para", pages.length, "rotas.");
