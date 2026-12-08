import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import { Footer, Header } from "./components/Layout";
import { Loading } from "./components/UI";
import Motion from "./components/DeferredMotion";
import RouteScroll from "./components/RouteScroll";
import Toast from "./components/Toast";
import Metadata from "./components/Metadata";
const Catalog = lazy(() => import("./pages/Catalog")),
  Detail = lazy(() => import("./pages/Detail")),
  Comparison = lazy(() => import("./pages/Comparison")),
  Info = lazy(() => import("./pages/Info"));
export default function App() {
  return (
    <>
      <Metadata />
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            {["/imoveis", "/alugar", "/comprar", "/favoritos"].map((path) => (
              <Route key={path} path={path} element={<Catalog />} />
            ))}
            <Route path="/comparar" element={<Comparison />} />
            <Route path="/imoveis/:slug" element={<Detail />} />
            <Route path="*" element={<Info />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Toast />
      <RouteScroll />
      <Motion />
    </>
  );
}
