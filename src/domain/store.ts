import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ComparisonItem, Favorite } from "./model";
interface Selection {
  favorites: Favorite[];
  compare: ComparisonItem[];
  toggle: (key: "favorites" | "compare", id: string) => boolean;
}
function readIds(value: unknown): string[] {
  return Array.isArray(value)
    ? [
        ...new Set(
          value.filter(
            (v): v is string => typeof v === "string" && /^[a-z0-9-]+$/.test(v),
          ),
        ),
      ]
    : [];
}
export const useSelection = create<Selection>()(
  persist(
    (set, get) => ({
      favorites: [],
      compare: [],
      toggle: (k, id) => {
        const items = get()[k];
        if (!items.includes(id) && k === "compare" && items.length >= 3)
          return false;
        set({
          [k]: items.includes(id)
            ? items.filter((x) => x !== id)
            : [...items, id],
        });
        return true;
      },
    }),
    {
      name: "vertice-selecao",
      version: 1,
      merge: (saved, current) => {
        if (!saved || typeof saved !== "object") return current;
        return {
          ...current,
          favorites: readIds("favorites" in saved ? saved.favorites : []),
          compare: readIds("compare" in saved ? saved.compare : []).slice(0, 3),
        };
      },
    },
  ),
);
