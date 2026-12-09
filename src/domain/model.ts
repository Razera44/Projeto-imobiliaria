import { z } from "zod/mini";
import { categories, amenities } from "./config";
z.config({ jitless: true });
export const propertyDTO = z.object({
  slug: z.string().check(z.regex(/^[a-z0-9-]+$/)),
  title: z.string().check(z.minLength(1)),
  category: z.enum(categories),
  deal: z.enum(["Comprar", "Alugar"]),
  location: z.object({
    city: z.string(),
    district: z.string(),
    lat: z.number().check(z.gte(-90), z.lte(90)),
    lng: z.number().check(z.gte(-180), z.lte(180)),
  }),
  price: z.int().check(z.positive()),
  area: z.number().check(z.positive()),
  total: z.number().check(z.positive()),
  beds: z.int().check(z.nonnegative()),
  baths: z.int().check(z.nonnegative()),
  parking: z.int().check(z.nonnegative()),
  suites: z.int().check(z.nonnegative()),
  fee: z.int().check(z.nonnegative()),
  tax: z.int().check(z.nonnegative()),
  features: z.array(z.enum(amenities)),
  images: z.array(z.int().check(z.nonnegative())).check(z.minLength(1)),
  description: z.string(),
  featured: z.boolean(),
  code: z.string(),
  date: z.iso.date(),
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

export const catalogDTO = z.array(propertyDTO);
