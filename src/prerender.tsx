import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import Catalog from "./pages/Catalog";
import Detail from "./pages/Detail";
import Info from "./pages/Info";
import Comparison from "./pages/Comparison";
import { propertyDTO } from "./domain/model";
export function renderPage(path: string, items: unknown[]) {
  const client = new QueryClient();
  client.setQueryData(
    ["properties"],
    items.map((p) => propertyDTO.parse(p)),
  );
  const html = renderToString(
    <QueryClientProvider client={client}>
      <StaticRouter location={path}>
        <App prerenderedPages={{ Catalog, Detail, Comparison, Info }} />
      </StaticRouter>
    </QueryClientProvider>,
  );
  client.clear();
  return html;
}
