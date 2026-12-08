import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Detail from "./pages/Detail";
import Info from "./pages/Info";
import Comparison from "./pages/Comparison";
import { Header, Footer } from "./components/Layout";
import { Route, Routes } from "react-router-dom";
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
        {path === "/" ? (
          <App />
        ) : (
          <>
            <Header />
            <main id="conteudo" tabIndex={-1}>
              <Routes>
                <Route path="/" element={<Home />} />
                {["/imoveis", "/comprar", "/alugar", "/favoritos"].map((r) => (
                  <Route key={r} path={r} element={<Catalog />} />
                ))}
                <Route path="/imoveis/:slug" element={<Detail />} />
                <Route path="/comparar" element={<Comparison />} />
                <Route path="*" element={<Info />} />
              </Routes>
            </main>
            <Footer />
          </>
        )}
      </StaticRouter>
    </QueryClientProvider>,
  );
  client.clear();
  return html;
}
