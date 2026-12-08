import { lazy, Suspense, type ComponentType } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import { Footer, Header } from "./components/Layout";
import { Loading } from "./components/UI";
import Motion from "./components/DeferredMotion";
import RouteScroll from "./components/RouteScroll";
import Toast from "./components/Toast";
import Metadata from "./components/Metadata";
const LazyCatalog = lazy(() => import("./pages/Catalog"));
const LazyDetail = lazy(() => import("./pages/Detail"));
const LazyComparison = lazy(() => import("./pages/Comparison"));
const LazyInfo = lazy(() => import("./pages/Info"));

export default function App({
  prerenderedPages,
}: {
  prerenderedPages?: Record<
    "Catalog" | "Detail" | "Comparison" | "Info",
    ComponentType
  >;
}) {
  const {
    Catalog = LazyCatalog,
    Detail = LazyDetail,
    Comparison = LazyComparison,
    Info = LazyInfo,
  } = prerenderedPages ?? {};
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
          <RouteScroll />
        </Suspense>
      </main>
      <Footer />
      <Toast />
      <Motion />
    </>
  );
}
