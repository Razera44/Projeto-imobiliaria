import {
  useEffect,
  useId,
  useRef,
  type ImgHTMLAttributes,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Heart,
  MapPin,
  Maximize,
  BedDouble,
  Bath,
  CarFront,
  X,
} from "lucide-react";
import { money, photo, type Property } from "../domain/model";
import { useSelection } from "../domain/store";
import { brand } from "../domain/config";
export function Brand() {
  return (
    <Link
      className="brand"
      to="/"
      aria-label={brand.name + " " + brand.subtitle + " — início"}
    >
      <svg aria-hidden="true" width="43" height="42" viewBox="0 0 43 42">
        <g fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M2 6 20.5 36 41 4 22 17 12 4H3l17.5 32M10 7l12 17 10-15" />
        </g>
      </svg>
      <span>
        {brand.name}
        <small>{brand.subtitle}</small>
      </span>
    </Link>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <i />
      {children}
    </div>
  );
}
export function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Caminho" className="crumb">
      <Link to="/">Início</Link> / {current}
    </nav>
  );
}
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const old = document.body.style.overflow;
    d?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d?.close();
      document.body.style.overflow = old;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      data-lenis-prevent
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialog-inner">
        <div className="row">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            className="circle"
            aria-label="Fechar"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Picture({
  id,
  alt,
  hero = false,
  sizes = hero
    ? "100vw"
    : "(max-width:700px) 92vw, (max-width:1000px) 48vw, 30vw",
  ...imageProps
}: {
  id: number;
  alt: string;
  hero?: boolean;
  sizes?: string;
} & Pick<
  ImgHTMLAttributes<HTMLImageElement>,
  "onLoad" | "onError" | "fetchPriority" | "loading"
>) {
  const widths = hero ? [640, 1200, 1920] : [640, 1200];
  const sources = (format: string) =>
    widths
      .map((w) => photo(id, w).replace(".webp", "." + format) + " " + w + "w")
      .join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={sources("avif")} sizes={sizes} />
      <img
        src={photo(id, hero ? 1920 : 640)}
        srcSet={sources("webp")}
        sizes={sizes}
        alt={alt}
        width="1200"
        height="800"
        loading={hero ? "eager" : "lazy"}
        fetchPriority={hero ? "high" : "auto"}
        {...imageProps}
      />
    </picture>
  );
}

export function FavoriteButton({ p }: { p: Property }) {
  const { favorites, toggle } = useSelection();
  const active = favorites.includes(p.slug);
  return (
    <button
      className="fav circle"
      aria-label={
        (active ? "Remover dos favoritos: " : "Salvar nos favoritos: ") +
        p.title
      }
      aria-pressed={active}
      onClick={() => toggle("favorites", p.slug)}
    >
      <Heart size={17} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({ p, sizes }: { p: Property; sizes?: string }) {
  return (
    <article className="card">
      <div className="card-photo">
        <Link to={"/imoveis/" + p.slug} tabIndex={-1} aria-hidden="true">
          <Picture id={p.images[0]} alt={p.title} sizes={sizes} />
        </Link>
        <span className="badge">
          {p.deal === "Comprar" ? "Venda" : "Locação"}
        </span>
        <FavoriteButton p={p} />
      </div>
      <div className="card-info">
        <div className="card-meta">
          <span className="card-category">{p.category}</span>
          <span className="place">
            <MapPin size={14} />
            {p.location.district}, {p.location.city}
          </span>
        </div>
        <h3>
          <Link to={"/imoveis/" + p.slug}>{p.title}</Link>
        </h3>
        <div className="specs">
          {[
            [Maximize, p.area + " m²", "Área"],
            [BedDouble, p.beds, "Quartos"],
            [Bath, p.baths, "Banheiros"],
            [CarFront, p.parking, "Vagas"],
          ].map(([Icon, val, label]) => {
            const I = Icon as typeof Bath;
            return (
              <span
                key={String(label)}
                title={String(label)}
                aria-label={label + " " + val}
              >
                <I size={15} />
                {String(val)}
              </span>
            );
          })}
        </div>
        <div className="row price">
          <strong>
            {money(p.price)}
            {p.deal === "Alugar" && <small> / mês</small>}
          </strong>
          <Link aria-label={"Ver imóvel " + p.title} to={"/imoveis/" + p.slug}>
            Ver imóvel <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function Loading() {
  return (
    <div role="status" className="loading">
      <span />
      Carregando imóveis…
    </div>
  );
}
export function Failure({ retry }: { retry: () => void }) {
  return (
    <div className="empty" role="alert">
      <h2>O catálogo não carregou</h2>
      <p>Verifique sua conexão e tente novamente.</p>
      <button className="primary" onClick={retry}>
        Tentar novamente
      </button>
    </div>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
