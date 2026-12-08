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
const pages = [
  [
    "/",
    "Espaços que inspiram vidas.",
    "Conheça a curadoria demonstrativa de imóveis Vértice.",
  ],
  [
    "/imoveis",
    "Catálogo de imóveis",
    "Explore casas, apartamentos e terrenos.",
  ],
  [
    "/comprar",
    "Imóveis à venda",
    "Consulte os imóveis disponíveis para compra.",
  ],
  ["/alugar", "Imóveis para alugar", "Explore a seleção para locação."],
  ["/contato", "Fale conosco", "Atendimento demonstrativo da Vértice."],
  [
    "/sobre",
    "Um olhar sobre o morar",
    "Conheça a proposta de curadoria da Vértice.",
  ],
  [
    "/anuncie-seu-imovel",
    "Anuncie seu imóvel",
    "Apresente seu imóvel à nossa curadoria.",
  ],
  [
    "/privacidade",
    "Política de privacidade",
    "Entenda o uso de dados na demonstração.",
  ],
  ["/termos", "Termos de uso", "Condições de utilização do catálogo."],
  [
    "/favoritos",
    "Seus favoritos",
    "Consulte os imóveis salvos neste navegador.",
  ],
  ["/comparar", "Compare imóveis", "Consulte as diferenças entre os imóveis."],
  ...items.map((p) => ["/imoveis/" + p.slug, p.title, p.description]),
];
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
const { renderPage } = await server.ssrLoadModule("/src/prerender.tsx");
for (const [route, title, desc] of pages) {
  const item = items.find((p) => route === "/imoveis/" + p.slug);
  const schema = {
    "@context": "https://schema.org",
    "@type": item ? "RealEstateListing" : "WebPage",
    name: title,
    description: desc,
    ...(base && { url: base + route }),
    ...(item && {
      datePosted: item.date,
      image: (base || "") + "/fotos/" + item.images[0] + "-1200.webp",
    }),
  };
  const media =
    (base || "") + "/fotos/" + (item?.images[0] ?? 2) + "-1200.webp";
  const extra =
    '<meta name="robots" content="' +
    (env.VITE_INDEXABLE === "true" &&
    base &&
    !["/comparar", "/favoritos"].includes(route)
      ? "index,follow"
      : "noindex,follow") +
    '"><meta property="og:title" content="' +
    esc(title) +
    ' | Vértice"><meta property="og:description" content="' +
    esc(desc) +
    '"><meta property="og:image" content="' +
    esc(media) +
    '"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">' +
    (base
      ? '<link rel="canonical" href="' +
        esc(base + route) +
        '"><meta property="og:url" content="' +
        esc(base + route) +
        '">'
      : "") +
    '<script type="application/ld+json">' +
    JSON.stringify(schema).replaceAll("<", "\\u003c") +
    "</script>";
  let html = template
    .replace(
      /<title>.*?<\/title>/,
      "<title>" + esc(title) + " | Vértice</title>",
    )
    .replace(
      /<meta name="description"[^>]*>/,
      '<meta name="description" content="' + esc(desc) + '">',
    )
    .replace("</head>", extra + "</head>")
    .replace(
      '<div id="root"></div>',
      '<div id="root">' + renderPage(route, items) + "</div>",
    );
  if (route === "/") {
    html = html
      .replace(
        "<head>",
        '<head><link rel="preload" as="image" type="image/avif" imagesrcset="/fotos/2-640.avif 640w, /fotos/2-1200.avif 1200w, /fotos/2-1920.avif 1920w" imagesizes="100vw" fetchpriority="high">',
      )
      .replace(
        "</body>",
        '<script type="application/json" id="initial-catalog">' +
          JSON.stringify(items).replaceAll("<", "\\u003c") +
          "</script></body>",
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
  template
    .replace(
      '<div id="root"></div>',
      '<div id="root">' + renderPage("/pagina-ausente", items) + "</div>",
    )
    .replace("</head>", '<meta name="robots" content="noindex,follow"></head>'),
);
await server.close();
await fs.writeFile(
  "dist/robots.txt",
  "User-agent: *\n" +
    (base && env.VITE_INDEXABLE === "true"
      ? "Allow: /\nDisallow: /*?\nSitemap: " + base + "/sitemap.xml\n"
      : "Disallow: /\n"),
);
await fs.writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (base
      ? pages
          .filter(([r]) => !["/comparar", "/favoritos"].includes(r))
          .map(([r]) => "<url><loc>" + esc(base + r) + "</loc></url>")
          .join("")
      : "") +
    "</urlset>",
);
console.log("HTML estático para", pages.length, "rotas.");
