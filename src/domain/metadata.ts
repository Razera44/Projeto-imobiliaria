import { brand } from "./config";
import type { Property } from "./model";
const pageCopy: Record<string, [title: string, description: string]> = {
  "/": [
    "Imóveis de arquitetura singular",
    "Explore a curadoria Vértice de casas, apartamentos e coberturas.",
  ],
  "/imoveis": [
    "Catálogo de imóveis",
    "Encontre casas, apartamentos e terrenos por localização, tipo e faixa de preço.",
  ],
  "/comprar": [
    "Imóveis à venda",
    "Consulte os imóveis à venda e refine sua busca por localização e características.",
  ],
  "/alugar": [
    "Imóveis para alugar",
    "Explore os imóveis para locação e compare as opções do catálogo.",
  ],
  "/comparar": [
    "Compare imóveis",
    "Compare preço, área e características de até três imóveis.",
  ],
  "/favoritos": [
    "Seus favoritos",
    "Consulte os imóveis que você salvou neste navegador.",
  ],
  "/anuncie-seu-imovel": [
    "Anuncie seu imóvel",
    "Apresente seu imóvel à curadoria Vértice.",
  ],
  "/sobre": [
    "Um olhar sobre o morar",
    "Conheça a proposta de curadoria imobiliária da Vértice.",
  ],
  "/contato": ["Fale conosco", "Encontre os canais de atendimento da Vértice."],
  "/termos": [
    "Termos de uso",
    "Consulte as condições de uso do catálogo Vértice.",
  ],
  "/privacidade": [
    "Política de privacidade",
    "Entenda como a Vértice trata os dados de navegação e formulário.",
  ],
};

export const staticRoutes = Object.keys(pageCopy);

export function getPageMetadata(
  path: string,
  origin: string,
  indexable: boolean,
  property?: Property,
  query = "",
) {
  const copy = Object.hasOwn(pageCopy, path) ? pageCopy[path] : undefined;
  const canonical = origin && (copy || property) ? origin + path : "";
  const name = property?.title ?? copy?.[0] ?? "Página não encontrada";
  const description =
    property?.description ??
    copy?.[1] ??
    "Consulte o catálogo Vértice para encontrar outros imóveis.";
  const title = name + " | " + brand.name;
  const image = origin + "/fotos/" + (property?.images[0] ?? 2) + "-1200.webp";
  const index =
    indexable &&
    !query &&
    !!(copy || property) &&
    !["/favoritos", "/comparar"].includes(path);
  const tags = {
    description,
    "og:title": title,
    "og:description": description,
    "og:image": image,
    "og:type": "website",
    "twitter:card": "summary_large_image",
    robots: index ? "index,follow" : "noindex,follow",
    ...(canonical && { "og:url": canonical }),
  };
  const structured = {
    "@context": "https://schema.org",
    "@type": property ? "RealEstateListing" : "WebPage",
    name,
    description,
    ...(canonical && { url: canonical }),
    ...(property && {
      datePosted: property.date,
      image,
      offers: {
        "@type": "Offer",
        price: property.price / 100,
        priceCurrency: "BRL",
        availability:
          "https://schema.org/" +
          (property.status === "Disponível" ? "InStock" : "OutOfStock"),
      },
    }),
  };
  return { title, canonical, tags, structured, index };
}

let canonicalOrigin: string | undefined;

export function updateMetadata(
  path: string,
  query: string,
  property?: Property,
) {
  let can = document.querySelector<HTMLLinkElement>("link[rel=canonical]");
  const origin = (canonicalOrigin ??= can
    ? new URL(can.href).origin
    : location.origin);
  const metadata = getPageMetadata(
    path,
    origin,
    import.meta.env.VITE_INDEXABLE === "true",
    property,
    query,
  );
  document.title = metadata.title;
  for (const [name, value] of Object.entries(metadata.tags)) {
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
  if (metadata.canonical) {
    if (!can) {
      can = document.createElement("link");
      can.rel = "canonical";
      document.head.append(can);
    }
    can.href = metadata.canonical;
  } else {
    can?.remove();
    document.querySelector('meta[property="og:url"]')?.remove();
  }
  let ld = document.querySelector<HTMLScriptElement>(
    'script[type="application/ld+json"]',
  );
  if (!ld) {
    ld = document.createElement("script");
    ld.type = "application/ld+json";
    document.head.append(ld);
  }
  ld.textContent = JSON.stringify(metadata.structured);
}
