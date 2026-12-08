import type { Property, PropertyFilters } from "./model";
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
