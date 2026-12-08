import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
const target = process.env.REVIEW_URL || "http://127.0.0.1:3000",
  dir = process.env.REVIEW_DIR || "../review";
await fs.mkdir(dir, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const props = JSON.parse(await fs.readFile("public/catalogo.json", "utf8"));
const routes = [
  "/",
  "/imoveis",
  "/comprar",
  "/alugar",
  "/favoritos",
  "/comparar",
  "/sobre",
  "/contato",
  "/anuncie-seu-imovel",
  "/privacidade",
  "/termos",
  "/ausente",
  ...props.map((p) => "/imoveis/" + p.slug),
];
const results = [],
  errors = [],
  broken = [];
const ctx = await b.newContext({ reducedMotion: "reduce" });
const pg = await ctx.newPage();
pg.on("pageerror", (e) => errors.push(String(e)));
pg.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
pg.on("requestfailed", (r) => broken.push([r.url(), r.failure()?.errorText]));
for (const [idx, route] of routes.entries()) {
  await pg.setViewportSize({ width: 1440, height: 900 });
  await pg.goto(target + route, { waitUntil: "domcontentloaded" });
  await pg.locator("h1").waitFor();
  if (route === "/imoveis" || route === "/")
    await pg.getByRole("article").first().waitFor();
  await pg.evaluate(() => document.fonts.ready);
  const r = { route, overflow: [], a11y: [] };
  for (const width of [1440, 1920, 1280, 1024, 768, 430, 390, 375, 320]) {
    await pg.setViewportSize({ width, height: width > 780 ? 900 : 812 });
    const overflow = await pg.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    if (overflow) r.overflow.push(width);
    if (width === 1440 || width === 390)
      await pg.screenshot({
        path: dir + "/" + String(idx).padStart(2, "0") + "-" + width + ".jpg",
        type: "jpeg",
        quality: 72,
        timeout: 12000,
      });
  }
  if (idx <= 12) {
    r.a11y = (
      await new AxeBuilder({ page: pg })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations.map((v) => [v.id, v.nodes.map((x) => x.target)]);
  }
  results.push(r);
  await fs.writeFile(
    dir + "/review.json",
    JSON.stringify({ results, errors, broken }, null, 2),
  );
}
await b.close();
console.log("Rotas:", routes.length);
