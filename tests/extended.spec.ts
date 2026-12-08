import { test, expect } from "@playwright/test";
test("mapa local agrupa imóveis e abre detalhes", async ({ page }) => {
  await page.goto("/imoveis?vista=mapa");
  await page.getByLabel("Explorar bairro no mapa").selectOption("Jardins");
  await page.getByRole("link", { name: "Apartamento Lumière" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Apartamento Lumière",
  );
});
test("lista, paginação e remoção individual", async ({ page }) => {
  await page.goto("/imoveis");
  await page.getByLabel("Visualização em lista").click();
  await page
    .getByRole("navigation", { name: "Paginação" })
    .getByText("2")
    .click();
  await expect(page.getByRole("article")).toHaveCount(6);
  await expect(page.getByRole("article").first()).toContainText(
    "Studio Aurora",
  );
  await page.goto("/imoveis?tipo=Casa&cidade=Barueri");
  await page.getByRole("button", { name: "Cidade · Barueri" }).click();
  await expect(page).toHaveURL(/tipo=Casa$/);
});
test("catálogo corrige parâmetros inválidos e mantém ordenação ao limpar filtros", async ({
  page,
}) => {
  await page.goto(
    "/imoveis?max=abc&vista=invalida&pagina=nan&ordem=menor&tipo=Casa",
  );
  await expect(page).toHaveURL(/\?ordem=menor&tipo=Casa$/);
  await expect(page.getByLabel("Visualização em grade")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("article").first()).toBeVisible();
  await page.getByLabel("Visualização em lista").click();
  await page
    .getByRole("button", { name: "Limpar filtros", exact: true })
    .click();
  await expect(page).toHaveURL(/\?ordem=menor&vista=lista$/);
  await expect(page.locator(".toolbar")).toContainText("18 imóveis");
  await expect(page.getByLabel("Visualização em lista")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
test("navegação por teclado foca a ficha e restaura a posição ao voltar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/imoveis");
  const link = page
    .getByRole("article")
    .nth(4)
    .getByRole("heading")
    .getByRole("link");
  await link.scrollIntoViewIfNeeded();
  const origin = await page.evaluate(() => window.scrollY);
  expect(origin).toBeGreaterThan(0);
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/imoveis\/.+/);
  await expect(page.getByRole("main")).toBeFocused();
  await page.goBack();
  await expect(link).toBeVisible();
  await expect
    .poll(async () =>
      Math.abs((await page.evaluate(() => window.scrollY)) - origin),
    )
    .toBeLessThanOrEqual(5);
});
test("captação exige cidade e tipologia", async ({ page }) => {
  await page.goto("/anuncie-seu-imovel");
  await page.getByRole("button", { name: "Simular envio" }).click();
  await expect(page.getByText("Informe a cidade.")).toBeVisible();
  await expect(page.getByText("Selecione o tipo.")).toBeVisible();
});
test("compartilhamento expõe URL copiável", async ({ page }) => {
  await page.goto("/imoveis/casa-do-bosque");
  await page.getByRole("button", { name: "Compartilhar imóvel" }).click();
  await expect(page.getByLabel("Link do imóvel")).toHaveValue(
    /imoveis\/casa-do-bosque$/,
  );
});
test("menu devolve foco e fecha por Escape", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 });
  await page.goto("/");
  const opener = page.getByLabel("Abrir menu");
  await opener.click();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});
test("mudanças repetidas de rota liberam mapas e diálogos", async ({
  page,
}) => {
  await page.goto("/imoveis?vista=mapa");
  for (let i = 0; i < 4; i++) {
    await expect(
      page.getByRole("region", {
        name: "Mapa regional de localizações aproximadas",
      }),
    ).toHaveCount(1);
    await page.getByRole("button", { name: "Filtros", exact: true }).click();
    await page.keyboard.press("Escape");
    await page
      .getByRole("navigation", { name: "Principal" })
      .getByText("Sobre")
      .click();
    await expect(page.locator("dialog,.leaflet-container")).toHaveCount(0);
    await page.goBack();
  }
  await expect(page.locator(".leaflet-container")).toHaveCount(1);
});
