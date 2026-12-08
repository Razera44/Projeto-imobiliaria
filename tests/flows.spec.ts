import { test, expect, type Page } from "@playwright/test";
const detail = "/imoveis/casa-do-bosque";
async function filter(page: Page) {
  await page.goto("/imoveis");
  await page.getByRole("button", { name: "Filtros", exact: true }).click();
  return page.getByRole("dialog");
}
test("01 início e mudança de destaque", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "inspiram vidas",
  );
  const photo = page.locator('.hero-photo[data-layer="current"] img');
  await expect(photo).toHaveJSProperty("complete", true);
  let resume!: () => void;
  const waitForPhoto = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route(/\/fotos\/0-\d+\.(avif|webp)$/, async (route) => {
    await waitForPhoto;
    await route.continue();
  });
  try {
    await page.getByLabel("Próximo destaque").click();
    await expect(
      page.locator('.hero-photo[data-layer="pending"] img'),
    ).toHaveAttribute("alt", "Villa Horizonte");
    await expect(photo).toHaveAttribute("alt", "Casa do Bosque");
    await expect(photo).toBeVisible();
  } finally {
    resume();
  }
  await expect(photo).toHaveAttribute("alt", "Villa Horizonte");
  await expect(page.locator(".hero-caption")).toContainText("Villa Horizonte");
});
test("02 navegação no cabeçalho", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Principal" })
    .getByText("Alugar")
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Imóveis para alugar",
  );
});
test("03 busca na home", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Localização", { exact: true }).selectOption("Barueri");
  await page.getByRole("button", { name: "Buscar imóveis" }).click();
  await expect(page).toHaveURL(/comprar\?cidade=Barueri/);
  await expect(page.getByRole("article").first()).toContainText("Barueri");
});
test("busca avançada valida preço e aplica somente os filtros confirmados", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Finalidade", { exact: true }).selectOption("Alugar");
  await page
    .getByLabel("Localização", { exact: true })
    .selectOption("São Paulo");
  await page
    .getByLabel("Tipo de imóvel", { exact: true })
    .selectOption("Apartamento");
  const opener = page.getByRole("button", {
    name: "Bairro e preço",
    exact: true,
  });
  const dialog = page.getByRole("dialog", { name: "Refinar busca" });
  const apply = dialog.getByRole("button", { name: "Aplicar" });
  const price = dialog.getByLabel("Preço máximo (R$)");
  await opener.click();
  await dialog.getByLabel("Bairro", { exact: true }).selectOption("Jardins");
  await price.fill("-1");
  await apply.click();
  await expect(price).toHaveAttribute("aria-invalid", "true");
  await expect(dialog.getByRole("alert")).toContainText("preço não negativo");
  await price.fill("15000");
  await apply.click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.locator(".hero-filters")).toContainText("15.000");
  await opener.click();
  await price.fill("1");
  await page.keyboard.press("Escape");
  await expect(page.locator(".hero-filters")).toContainText("15.000");
  await page.getByRole("button", { name: "Buscar imóveis" }).click();
  await expect(page).toHaveURL(/\/alugar\?.*bairro=Jardins.*max=15000/);
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article").first()).toContainText("Lumière");
});
test("04 limite de preço", async ({ page }) => {
  const d = await filter(page);
  await d.getByLabel("Preço máximo").fill("6500");
  await d.getByRole("button", { name: "Aplicar" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
});
test("05 categoria", async ({ page }) => {
  const d = await filter(page);
  await d.getByLabel("Tipo de imóvel").selectOption("Terreno");
  await d.getByRole("button", { name: "Aplicar" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
});
test("06 filtros combinados", async ({ page }) => {
  const d = await filter(page);
  await d.getByLabel("Finalidade").selectOption("Alugar");
  await d.getByLabel("Cidade", { exact: true }).selectOption("São Paulo");
  await d.getByLabel("Tipo de imóvel").selectOption("Apartamento");
  await d.getByRole("button", { name: "Aplicar" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article")).toContainText("Lumière");
});
test("07 ordenação", async ({ page }) => {
  await page.goto("/imoveis");
  await page.getByLabel("Ordenar por").selectOption("maior");
  await expect(page.getByRole("article").first()).toContainText(
    "Villa Horizonte",
  );
});
test("08 limpar filtros", async ({ page }) => {
  await page.goto("/imoveis?tipo=Terreno");
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await expect(page.getByText("18 imóveis", { exact: true })).toBeVisible();
});
test("09 estado vazio", async ({ page }) => {
  await page.goto("/imoveis?max=1");
  await expect(
    page.getByRole("heading", { name: "Nenhum imóvel encontrado" }),
  ).toBeVisible();
});
test("10 abrir detalhes", async ({ page }) => {
  await page.goto("/imoveis");
  await page.getByRole("link", { name: "Casa do Bosque", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Casa do Bosque",
  );
  await expect(page.getByText("VT-1001")).toBeVisible();
});
test("11 galeria ampliada e teclado", async ({ page }) => {
  await page.goto(detail);
  await page.getByRole("button", { name: "Ampliar galeria" }).click();
  const d = page.getByRole("dialog");
  const gallery = d.getByRole("region", { name: "Galeria de fotos" });
  await expect(gallery).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(d.getByText("2 / 4")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
});
for (const [id, title] of [
  [12, "salvar"],
  [13, "restaurar após reload"],
  [14, "remover"],
] as const)
  test(id + " favoritos " + title, async ({ page }) => {
    await page.goto("/imoveis");
    await page
      .getByLabel("Salvar nos favoritos: Casa do Bosque", { exact: true })
      .click();
    await page.getByRole("link", { name: "Favoritos, 1 salvos" }).click();
    if (id === 13) await page.reload();
    await expect(page.getByRole("article")).toHaveCount(1);
    if (id === 14) {
      await page.getByLabel("Remover dos favoritos: Casa do Bosque").click();
      await expect(
        page.getByText("Você ainda não salvou imóveis"),
      ).toBeVisible();
    }
  });
test("15 comparação de imóveis", async ({ page }) => {
  await page.goto(detail);
  await page.getByText("Adicionar à comparação").click();
  await page.getByRole("link", { name: "Comparar imóveis (1)" }).click();
  await page.getByLabel("Adicionar imóvel").selectOption("villa-horizonte");
  await expect(page.getByRole("table")).toContainText("Villa Horizonte");
  await expect(page.getByRole("table")).toContainText("Preço por m²");
});
test("16 validação de contato", async ({ page }) => {
  await page.goto("/contato");
  await page.getByRole("button", { name: "Simular envio" }).click();
  await expect(page.getByText("Informe um telefone com DDD.")).toBeVisible();
});
test("17 visita demonstrativa", async ({ page }) => {
  await page.goto(detail);
  await page
    .getByRole("button", { name: "Agendar visita", exact: true })
    .click();
  const d = page.getByRole("dialog");
  await d.getByLabel("Nome completo").fill("Pessoa Teste");
  await d.getByLabel("E-mail").fill("teste@example.com");
  await d.getByLabel("Telefone").fill("11999998888");
  await d.getByLabel("Data desejada").fill("2099-02-10");
  await d.getByLabel("Horário desejado").selectOption("14:00");
  await d.getByRole("checkbox").check();
  await d.getByRole("button", { name: "Simular envio" }).click();
  await expect(
    d.getByRole("heading", { name: "Simulação concluída" }),
  ).toBeFocused();
});
test("18 navegação mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 });
  await page.goto("/");
  await page.getByLabel("Abrir menu").click();
  await page.getByRole("dialog").getByRole("link", { name: "Sobre" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("olhar");
});
test("19 teclado e foco", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByText("Ir para conteúdo")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});
test("20 página 404", async ({ page }) => {
  await page.goto("/ausente");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "não encontrada",
  );
});
test("21 URL restaurada", async ({ page }) => {
  await page.goto("/imoveis?tipo=Terreno&ordem=menor");
  await page.reload();
  await expect(page.getByRole("article").first()).toContainText(
    "Lote do Mirante",
  );
  await expect(page.getByLabel("Ordenar por")).toHaveValue("menor");
});
test("22 falha e recuperação", async ({ page }) => {
  await page.route("**/catalogo.json", (r) =>
    r.fulfill({ status: 503, body: "" }),
  );
  await page.goto("/imoveis");
  await expect(page.getByRole("alert")).toContainText("não carregou");
  await page.unroute("**/catalogo.json");
  await page.getByRole("button", { name: "Tentar novamente" }).click();
  await expect(page.getByRole("article")).toHaveCount(6);
});
test("miniaturas selecionam o destaque com o teclado", async ({ page }) => {
  await page.goto("/");
  const thumb = page.getByRole("button", {
    name: "Apartamento Lumière",
    exact: true,
  });
  await thumb.focus();
  await page.keyboard.press("Enter");
  await expect(thumb).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".hero-caption-text")).toContainText("185 m²");
  await expect(
    page.locator('.hero-photo[data-layer="current"] img'),
  ).toHaveAttribute("alt", "Apartamento Lumière");
});
