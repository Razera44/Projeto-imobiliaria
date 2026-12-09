import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { useLocation, useSearchParams, Link } from "react-router-dom";
import {
  Grid2X2,
  List,
  Map,
  SlidersHorizontal,
  Heart,
  ArrowUpRight,
  X,
} from "lucide-react";
import { useProperties } from "../domain/repository";
import { catalogSorts, normalizeCatalogQuery, search } from "../domain/search";
import {
  Card,
  Picture,
  Empty,
  Failure,
  Loading,
  Breadcrumb,
  Eyebrow,
} from "../components/UI";
import Filters, { clearFilters, isFilter, labels } from "../components/Filters";
import { useSelection } from "../domain/store";
const PropertyMap = lazy(() => import("../components/Map"));
export default function Catalog() {
  const { pathname } = useLocation(),
    [params, setUrl] = useSearchParams(),
    [open, setOpen] = useState(false);
  const favorites = useSelection((s) => s.favorites),
    emptySelection = pathname === "/favoritos" && favorites.length === 0,
    query = useProperties(!emptySelection);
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
  const url = useMemo(
    () => normalizeCatalogQuery(params, fixed),
    [params, fixed],
  );
  const items = useMemo(() => {
    const q = new URLSearchParams(url);
    if (fixed) q.set("negocio", fixed);
    return search(
      (query.data || []).filter(
        (property) => !saved || favorites.includes(property.slug),
      ),
      q,
    );
  }, [query.data, saved, favorites, url, fixed]);
  const pages = Math.max(1, Math.ceil(items.length / 6));
  const requestedPage = Number(url.get("pagina") ?? 1);
  const page = Math.min(pages, requestedPage);
  const view = url.get("vista") ?? "grade";
  const activeFilters = Array.from(url.entries()).filter(
    (entry): entry is [keyof typeof labels, string] => isFilter(entry[0]),
  );

  useEffect(() => {
    const normalized = new URLSearchParams(url);
    if (query.isSuccess && page !== requestedPage) {
      if (page > 1) normalized.set("pagina", String(page));
      else normalized.delete("pagina");
    }
    if (params.toString() !== normalized.toString()) {
      setUrl(normalized, { replace: true });
    }
  }, [url, params, page, requestedPage, query.isSuccess, setUrl]);

  const change = (k: string, v: string) => {
    const n = new URLSearchParams(url);
    n.delete("pagina");
    if (v) n.set(k, v);
    else n.delete(k);
    setUrl(n);
  };
  if (emptySelection)
    return (
      <section className="wrap page favorites-page">
        <Breadcrumb current={title} />
        <h1>{title}</h1>
        <div className="saved-intro">
          <div className="saved-copy">
            <Heart size={26} strokeWidth={1.2} aria-hidden="true" />
            <h2>Você ainda não salvou imóveis</h2>
            <p>
              Toque no coração de um imóvel para guardá-lo aqui e voltar a ele
              quando quiser.
            </p>
            <Link className="primary" to="/imoveis">
              Explorar imóveis <ArrowUpRight size={17} />
            </Link>
          </div>
          <Picture
            id={1}
            sizes="(max-width:700px) 90vw, 46vw"
            alt=""
            loading="eager"
          />
        </div>
      </section>
    );
  return (
    <section className="wrap page">
      <Breadcrumb current={title} />
      <Eyebrow>Seleção Razera</Eyebrow>
      <h1>{title}</h1>
      <div className="toolbar">
        <button
          className="secondary"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <SlidersHorizontal size={16} />
          Filtros
        </button>
        <strong role="status">
          {query.isSuccess &&
            `${items.length} ${items.length === 1 ? "imóvel" : "imóveis"}`}
        </strong>
        <label className="sort">
          <span className="sr-only">Ordenar por</span>
          <select
            value={url.get("ordem") || ""}
            onChange={(e) => change("ordem", e.target.value)}
          >
            {catalogSorts.map(([v, l]) => (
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
      {activeFilters.length > 0 && (
        <div className="chips" role="group" aria-label="Filtros ativos">
          {activeFilters.map(([key, value]) => (
            <button
              key={`${key}:${value}`}
              aria-label={`Remover filtro ${labels[key]} · ${value}`}
              onClick={() => {
                const next = new URLSearchParams(url);
                next.delete(key, value);
                next.delete("pagina");
                setUrl(next);
              }}
            >
              {labels[key]} · {value}
              <X size={13} />
            </button>
          ))}
          <button
            className="clear-filters"
            onClick={() => setUrl(clearFilters(url))}
          >
            Limpar filtros
          </button>
        </div>
      )}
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
            <button
              className="primary"
              onClick={() => setUrl(clearFilters(url))}
            >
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
          <h2 className="sr-only">Resultados da busca</h2>
          <div
            className={
              "cards " + (view === "lista" ? "list" : "editorial-cards")
            }
          >
            {items.slice((page - 1) * 6, page * 6).map((p, index) => (
              <Card
                p={p}
                key={p.slug}
                sizes={
                  view === "lista"
                    ? undefined
                    : index === 0
                      ? "(max-width:700px) 90vw, min(51vw, 864px)"
                      : "(max-width:700px) 90vw, min(44vw, 740px)"
                }
              />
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
