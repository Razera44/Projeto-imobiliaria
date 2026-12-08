import { amenities, categories } from "./config";
import type { Property, PropertyFilters } from "./model";
export const catalogSorts = [
  ["", "Mais recentes"],
  ["menor", "Menor preço"],
  ["maior", "Maior preço"],
  ["area", "Maior área"],
  ["destaques", "Destaques"],
] as const;

const filterChoices: Record<string, readonly string[]> = {
  negocio: ["Comprar", "Alugar"],
  tipo: categories,
  ordem: catalogSorts.slice(1).map(([value]) => value),
  vista: ["grade", "lista", "mapa"],
};
const numericFilters = [
  "min",
  "max",
  "areaMin",
  "areaMax",
  "quartos",
  "banheiros",
  "vagas",
];

export function normalizeCatalogQuery(url: URLSearchParams, fixed: string) {
  const normalized = new URLSearchParams(url);
  for (const [key, choices] of Object.entries(filterChoices)) {
    const value = url.get(key);
    if (value && choices.includes(value)) normalized.set(key, value);
    else normalized.delete(key);
  }
  for (const key of [...numericFilters, "pagina"]) {
    const value = url.get(key)?.trim();
    const number = Number(value);
    const valid =
      key === "pagina"
        ? Number.isSafeInteger(number) && number > 0
        : Number.isFinite(number) && number >= 0;
    if (value && valid) normalized.set(key, value);
    else normalized.delete(key);
  }
  for (const key of ["cidade", "bairro"]) {
    const value = url.get(key)?.trim();
    if (value) normalized.set(key, value);
    else normalized.delete(key);
  }
  if (fixed) normalized.delete("negocio");
  const features = url.getAll("item");
  const accepted = new Set<string>(amenities);
  for (const value of new Set(features)) {
    if (!accepted.has(value)) normalized.delete("item", value);
    else if (features.indexOf(value) !== features.lastIndexOf(value)) {
      normalized.delete("item", value);
      normalized.append("item", value);
    }
  }
  return normalized;
}

export function search(items: Property[], q: PropertyFilters) {
  const eq = (v: string, k: string) => !q.get(k) || q.get(k) === v;
  const min = (n: number, k: string) => !q.get(k) || n >= Number(q.get(k));
  const max = (n: number, k: string) => !q.get(k) || n <= Number(q.get(k));
  return items
    .filter(
      (p) =>
        eq(p.deal, "negocio") &&
        eq(p.category, "tipo") &&
        eq(p.location.city, "cidade") &&
        eq(p.location.district, "bairro") &&
        min(p.price / 100, "min") &&
        max(p.price / 100, "max") &&
        min(p.area, "areaMin") &&
        max(p.area, "areaMax") &&
        min(p.beds, "quartos") &&
        min(p.baths, "banheiros") &&
        min(p.parking, "vagas") &&
        q.getAll("item").every((f) => p.features.some((x) => x === f)),
    )
    .sort((a, b) => {
      switch (q.get("ordem")) {
        case "menor":
          return a.price - b.price;
        case "maior":
          return b.price - a.price;
        case "area":
          return b.area - a.area;
        case "destaques":
          return Number(b.featured) - Number(a.featured);
        default:
          return b.date.localeCompare(a.date);
      }
    });
}
