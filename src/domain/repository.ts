import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { propertyDTO, type Property } from "./model";
export interface PropertyRepository {
  list(signal: AbortSignal): Promise<Property[]>;
}
export class HttpRepository implements PropertyRepository {
  constructor(private url: string) {}
  async list(signal: AbortSignal) {
    const res = await fetch(this.url, { signal });
    if (!res.ok) throw Error("Falha ao carregar catálogo");
    return z.array(propertyDTO).parse(await res.json());
  }
}
export class DemoRepository extends HttpRepository {
  private failNext =
    import.meta.env.DEV && import.meta.env.VITE_DEMO_FAIL_ONCE === "true";
  constructor() {
    super("/catalogo.json");
  }
  async list(signal: AbortSignal) {
    if (this.failNext && !signal.aborted) {
      await Promise.resolve();
      signal.throwIfAborted();
      this.failNext = false;
      throw Error("Falha demonstrativa");
    }
    return super.list(signal);
  }
}
const repository = import.meta.env.VITE_PROPERTIES_URL
  ? new HttpRepository(import.meta.env.VITE_PROPERTIES_URL)
  : new DemoRepository();
export const useProperties = () =>
  useQuery({
    queryKey: ["properties"],
    queryFn: ({ signal }) => repository.list(signal),
    staleTime: 300000,
    retry: false,
  });
