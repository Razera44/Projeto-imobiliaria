import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
const dir = process.env.REVIEW_DIR || "../review-final";
await fs.mkdir(dir, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
const issues = [];
page.on("pageerror", (e) => issues.push(e.stack || e.message));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("404")) issues.push(m.text());
});
await page.addInitScript(() => {
  window.interactionTimes = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (e.interactionId) window.interactionTimes.push(e.duration);
  }).observe({ type: "event", buffered: true, durationThreshold: 16 });
});
await page.goto(base + "/");
await page.getByLabel("Próximo destaque").click();
await page.getByRole("button", { name: "Mais imóveis em destaque" }).click();
await page.getByRole("button", { name: "Destaques anteriores" }).click();
await page.getByRole("link", { name: "Explorar imóveis", exact: true }).click();
await page.getByRole("button", { name: "Filtros", exact: true }).click();
await page.getByRole("dialog").screenshot({ path: dir + "/filtros.jpg" });
await page.keyboard.press("Escape");
const client = await page.context().newCDPSession(page);
await client.send("Performance.enable");
const sample = async () => {
  await client.send("HeapProfiler.collectGarbage");
  const m = await client.send("Performance.getMetrics");
  return Object.fromEntries(
    m.metrics
      .filter((x) =>
        ["JSHeapUsedSize", "Nodes", "JSEventListeners"].includes(x.name),
      )
      .map((x) => [x.name, x.value]),
  );
};
const heap = [];
for (let i = 0; i < 10; i++) {
  await page.getByLabel("Visualização em mapa").click();
  await page.getByLabel("Explorar bairro no mapa").selectOption("Jardins");
  await page
    .getByRole("link", { name: "Apartamento Lumière", exact: true })
    .waitFor();
  await page.getByLabel("Visualização em grade").click();
  await page.getByRole("article").first().waitFor();
  if ([1, 5, 9].includes(i)) heap.push(await sample());
}
const events = await page.evaluate(() => window.interactionTimes);
await page.getByRole("link", { name: "Casa do Bosque", exact: true }).click();
await page.getByRole("button", { name: "Ampliar galeria" }).click();
await page.getByRole("dialog").screenshot({ path: dir + "/galeria.jpg" });
await page.keyboard.press("Escape");
await page.getByRole("button", { name: "Adicionar à comparação" }).click();
await page.getByRole("link", { name: "Comparar imóveis (1)" }).click();
await page.getByLabel("Adicionar imóvel").selectOption("villa-horizonte");
await page.screenshot({ path: dir + "/comparar.jpg" });
const list = JSON.parse(await fs.readFile("public/catalogo.json", "utf8"));
const routes = [
  "/",
  "/imoveis",
  "/comprar",
  "/alugar",
  "/sobre",
  "/contato",
  "/favoritos",
  "/comparar",
  "/termos",
  "/privacidade",
  "/anuncie-seu-imovel",
  ...list.map((p) => "/imoveis/" + p.slug),
];
const urls = new Set();
for (const r of routes) {
  const res = await fetch(base + r);
  if (res.status !== 200) issues.push(r + " " + res.status);
  const html = await res.text();
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#]*?)"/g))
    urls.add(match[1].replaceAll("&amp;", "&"));
}
for (const path of urls) {
  const res = await fetch(base + path, { method: "HEAD" });
  if (res.status !== 200) issues.push(path + " " + res.status);
}
const missing = await fetch(base + "/pagina-inexistente", { method: "HEAD" });
if (missing.status !== 404) issues.push("Status de 404 incorreto");
await b.close();
await fs.writeFile(
  dir + "/release.json",
  JSON.stringify(
    {
      routes: routes.length,
      internalTargets: urls.size,
      missing: missing.status,
      issues,
      heap,
      eventDurationsMs: events,
    },
    null,
    2,
  ),
);
if (issues.length) process.exitCode = 1;
