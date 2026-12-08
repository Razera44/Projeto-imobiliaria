import { useState, lazy, Suspense } from "react";
import { useLocation, useSearchParams, Link } from "react-router-dom";
import { Grid2X2, List, Map, SlidersHorizontal, X } from "lucide-react";
import { useProperties } from "../domain/repository";
import { search } from "../domain/search";
import {
  Card,
  Empty,
  Failure,
  Loading,
  Breadcrumb,
  Eyebrow,
} from "../components/UI";
import Filters, { labels } from "../components/Filters";
import { useSelection } from "../domain/store";
const PropertyMap = lazy(() => import("../components/Map"));
export default function Catalog() {
  const { pathname } = useLocation(),
    [url, setUrl] = useSearchParams(),
    [open, setOpen] = useState(false);
  const favorites = useSelection((s) => s.favorites),
    query = useProperties();
  const fixed =
      pathname === "/comprar"
        ? "Comprar"
        : pathname === "/alugar"
          ? "Alugar"
          : "",
    saved = pathname === "/favoritos";
  const title = saved
    ? "Seus favoritos"
    : fixed === "Comprar"
      ? "Imóveis à venda"
      : fixed === "Alugar"
        ? "Imóveis para alugar"
        : "Catálogo de imóveis";
  const q = new URLSearchParams(url);
  if (fixed) q.set("negocio", fixed);
  const items = search(
      (query.data || []).filter((x) => !saved || favorites.includes(x.slug)),
      q,
    ),
    pages = Math.max(1, Math.ceil(items.length / 6)),
    page = Math.min(
      pages,
      Math.max(1, parseInt(url.get("pagina") || "1") || 1),
    ),
    view = url.get("vista") || "grade";
  const change = (k: string, v: string) => {
    const n = new URLSearchParams(url);
    n.delete("pagina");
    if (v) n.set(k, v);
    else n.delete(k);
    setUrl(n);
  };
  return (
    <section className="wrap page">
      <Breadcrumb current={title} />
      <Eyebrow>Seleção Vértice</Eyebrow>
      <h1>{title}</h1>
      <div className="toolbar">
        <button className="secondary" onClick={() => setOpen(true)}>
          <SlidersHorizontal size={16} />
          Filtros
        </button>
        <strong aria-live="polite">
          {items.length} {items.length === 1 ? "imóvel" : "imóveis"}
        </strong>
        <label className="sort">
          <span className="sr-only">Ordenar por</span>
          <select
            value={url.get("ordem") || ""}
            onChange={(e) => change("ordem", e.target.value)}
          >
            {[
              ["", "Mais recentes"],
              ["menor", "Menor preço"],
              ["maior", "Maior preço"],
              ["area", "Maior área"],
              ["destaques", "Destaques"],
            ].map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <div className="view-toggle">
          {[
            [Grid2X2, "grade"],
            [List, "lista"],
            [Map, "mapa"],
          ].map(([I, v]) => {
            const Icon = I as typeof List;
            return (
              <button
                key={String(v)}
                title={"Visualização em " + v}
                aria-label={"Visualização em " + v}
                aria-pressed={view === v}
                onClick={() => change("vista", String(v))}
              >
                <Icon size={17} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="chips">
        {Array.from(url.entries())
          .filter(([k]) => labels[k] && !(fixed && k === "negocio"))
          .map(([k, v]) => (
            <button
              key={k + v}
              onClick={() => {
                const n = new URLSearchParams(url);
                n.delete(k, v);
                n.delete("pagina");
                setUrl(n);
              }}
            >
              {labels[k]} · {v}
              <X size={13} />
            </button>
          ))}
        {Array.from(url.keys()).some((k) => labels[k]) && (
          <button onClick={() => setUrl({})}>Limpar filtros</button>
        )}
      </div>
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <Failure retry={query.refetch} />
      ) : !items.length ? (
        <Empty
          title={
            saved && !favorites.length
              ? "Você ainda não salvou imóveis"
              : "Nenhum imóvel encontrado"
          }
        >
          <p>
            {saved
              ? "Use o coração nos imóveis que deseja rever."
              : "Experimente ampliar sua busca ou remover filtros."}
          </p>
          {saved ? (
            <Link className="primary" to="/imoveis">
              Explorar imóveis
            </Link>
          ) : (
            <button className="primary" onClick={() => setUrl({})}>
              Limpar busca
            </button>
          )}
        </Empty>
      ) : view === "mapa" ? (
        <Suspense fallback={<Loading />}>
          <PropertyMap items={items} />
        </Suspense>
      ) : (
        <>
          <div className={"cards " + (view === "lista" ? "list" : "")}>
            {items.slice((page - 1) * 6, page * 6).map((p) => (
              <Card p={p} key={p.slug} />
            ))}
          </div>
          {pages > 1 && (
            <nav className="pagination" aria-label="Paginação">
              {Array.from({ length: pages }, (_, i) => (
                <button
                  key={i}
                  aria-current={page === i + 1 ? "page" : undefined}
                  onClick={() => {
                    change("pagina", String(i + 1));
                    window.scrollTo(0, 0);
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </nav>
          )}
        </>
      )}
      {saved &&
        query.data &&
        favorites.some((id) => !query.data.some((p) => p.slug === id)) && (
          <p>
            Há imóveis salvos que saíram do catálogo.{" "}
            {favorites
              .filter((id) => !query.data.some((p) => p.slug === id))
              .map((id) => (
                <button
                  key={id}
                  onClick={() =>
                    useSelection.getState().toggle("favorites", id)
                  }
                >
                  Remover {id}
                </button>
              ))}
          </p>
        )}
      {open && (
        <Filters
          fixed={!!fixed}
          initial={url}
          close={() => setOpen(false)}
          apply={(n) => {
            n.delete("pagina");
            setUrl(n);
          }}
        />
      )}
    </section>
  );
}
