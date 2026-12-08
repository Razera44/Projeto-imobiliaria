import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { updateMetadata } from "../domain/metadata";
import type { Property } from "../domain/model";
export default function Metadata() {
  const { pathname, search } = useLocation(),
    client = useQueryClient();
  useEffect(() => {
    const sync = () => {
      const p = client
        .getQueryData<Property[]>(["properties"])
        ?.find((p) => pathname === "/imoveis/" + p.slug);
      if (
        pathname.startsWith("/imoveis/") &&
        !p &&
        !["success", "error"].includes(
          client.getQueryState(["properties"])?.status ?? "",
        )
      )
        return;
      updateMetadata(pathname, search, p);
    };
    sync();
    if (pathname.startsWith("/imoveis/"))
      return client.getQueryCache().subscribe((event) => {
        if (
          event.type === "updated" &&
          event.query.queryKey[0] === "properties"
        )
          sync();
      });
  }, [pathname, search, client]);
  return null;
}
