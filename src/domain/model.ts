import { z } from "zod";
import { categories, amenities } from "./config";
z.config({ jitless: true });
export const propertyDTO = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  category: z.enum(categories),
  deal: z.enum(["Comprar", "Alugar"]),
  location: z.object({
    city: z.string(),
    district: z.string(),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  price: z.number().int().positive(),
  area: z.number().positive(),
  total: z.number().positive(),
  beds: z.number().int().nonnegative(),
  baths: z.number().int().nonnegative(),
  parking: z.number().int().nonnegative(),
  suites: z.number().int().nonnegative(),
  fee: z.number().int().nonnegative(),
  tax: z.number().int().nonnegative(),
  features: z.array(z.enum(amenities)),
  images: z.array(z.number().int().nonnegative()).min(1),
  description: z.string(),
  featured: z.boolean(),
  code: z.string(),
  date: z.string().date(),
  status: z.enum(["Disponível", "Indisponível"]),
});
export type Property = z.infer<typeof propertyDTO>;
export type PropertyLocation = Property["location"];
export type PropertyCategory = Property["category"];
export type PropertyFeatures = Property["features"];
export type PropertyStatus = Property["status"];
export type PropertyPrice = number;
export type PropertyImage = { src: string; alt: string };
export type Realtor = { name: string; creci: string };
export type Favorite = Property["slug"];
export type ComparisonItem = Property["slug"];
export type PropertyFilters = URLSearchParams;
export type PropertySearchResult = { items: Property[]; total: number };
export const money = (cents: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(cents / 100);
export const perMeter = (p: Property) => Math.round(p.price / p.area);
export const photo = (id: number, w = 1200) =>
  "/fotos/" + id + "-" + w + ".webp";
