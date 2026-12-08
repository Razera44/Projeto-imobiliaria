import { brand } from "./config";
import type { Property } from "./model";
const titles: Record<string, string> = {
  "/": "Imóveis de arquitetura singular",
  "/imoveis": "Catálogo de imóveis",
  "/comprar": "Imóveis à venda",
  "/alugar": "Imóveis para alugar",
  "/comparar": "Compare imóveis",
  "/favoritos": "Seus favoritos",
  "/anuncie-seu-imovel": "Anuncie seu imóvel",
  "/sobre": "Um olhar sobre o morar",
  "/contato": "Fale conosco",
  "/termos": "Termos de uso",
  "/privacidade": "Política de privacidade",
};
export function updateMetadata(
  path: string,
  query: string,
  property?: Property,
) {
  const title =
    property?.title ||
    titles[path] ||
    (path.startsWith("/imoveis/")
      ? "Detalhes do imóvel"
      : "Página não encontrada");
  document.title = title + " | " + brand.name;
  const desc =
    property?.description ||
    (path === "/"
      ? "Curadoria de casas, apartamentos e coberturas. Explore o catálogo demonstrativo da Vértice."
      : title + " — conheça a seleção e os serviços da Vértice.");
  const canonical = location.origin + path;
  const index =
    import.meta.env.VITE_INDEXABLE === "true" &&
    !query &&
    !!(titles[path] || property) &&
    !["/favoritos", "/comparar"].includes(path);
  for (const [name, value] of [
    ["description", desc],
    ["og:title", document.title],
    ["og:description", desc],
    ["og:url", canonical],
    [
      "og:image",
      location.origin + "/fotos/" + (property?.images[0] ?? 2) + "-1200.webp",
    ],
    ["twitter:card", "summary_large_image"],
    ["robots", index ? "index,follow" : "noindex,follow"],
  ]) {
    const attr = name.startsWith("og:") ? "property" : "name";
    let el = document.querySelector<HTMLMetaElement>(
      "meta[" + attr + '="' + name + '"]',
    );
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, name);
      document.head.append(el);
    }
    el.content = value;
  }
  let can = document.querySelector<HTMLLinkElement>("link[rel=canonical]");
  if (!can) {
    can = document.createElement("link");
    can.rel = "canonical";
    document.head.append(can);
  }
  can.href = canonical;
  let ld = document.querySelector<HTMLScriptElement>(
    'script[type="application/ld+json"]',
  );
  if (!ld) {
    ld = document.createElement("script");
    ld.type = "application/ld+json";
    document.head.append(ld);
  }
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": property ? "RealEstateListing" : "WebPage",
    name: title,
    description: desc,
    url: canonical,
    ...(property && { datePosted: property.date }),
  });
}
