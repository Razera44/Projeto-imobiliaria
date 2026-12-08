import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ArrowDown,
} from "lucide-react";
import { Card, Eyebrow, Failure, Loading, Picture } from "../components/UI";
import HeroSearch from "../components/HeroSearch";
import { useProperties } from "../domain/repository";
import { categories, regions } from "../domain/config";
const slides = [
  { id: 2, title: "Casa do Bosque", place: "Alto de Pinheiros, SP" },
  { id: 0, title: "Villa Horizonte", place: "Alphaville, SP" },
  { id: 1, title: "Apartamento Lumière", place: "Jardins, SP" },
];
export default function Home() {
  const { data, isPending, isError, refetch } = useProperties();
  const [highlight, setHighlight] = useState({
    active: 0,
    previous: null as number | null,
    requested: 0,
    failed: false,
  });
  const [filter, pick] = useState("Todos");
  const [offset, setOffset] = useState(0);
  const picks = (data || []).filter(
    (p) =>
      p.featured &&
      (filter === "Todos" ||
        p.category ===
          {
            Casas: "Casa",
            Apartamentos: "Apartamento",
            Coberturas: "Cobertura",
          }[filter]),
  );
  const { active, previous, requested, failed } = highlight;
  const slide = slides[active];
  const property = data?.find((p) => p.title === slide.title);
  function selectHighlight(target: number | { step: number }) {
    setHighlight((current) => {
      const next =
        typeof target === "number"
          ? target
          : (current.requested + target.step + slides.length) % slides.length;
      return {
        ...current,
        requested: next,
        ...(next === current.previous && {
          active: next,
          previous: current.active,
        }),
        failed: false,
      };
    });
  }
  function finishHighlight(index: number, ready: boolean) {
    setHighlight((current) => {
      if (current.requested !== index || current.active === index)
        return current;
      return ready
        ? {
            active: index,
            previous: current.active,
            requested: index,
            failed: false,
          }
        : { ...current, requested: current.active, failed: true };
    });
  }
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-bg">
          {Array.from(new Set([previous, active, requested])).map((index) => {
            if (index === null) return null;
            const item = slides[index];
            const layer =
              index === active
                ? "current"
                : index === previous
                  ? "previous"
                  : "pending";
            return (
              <div
                key={item.id}
                className="hero-photo"
                data-layer={layer}
                data-transition={layer === "current" && previous !== null}
                aria-hidden={layer !== "current" || undefined}
              >
                <Picture
                  id={item.id}
                  alt={item.title}
                  hero
                  fetchPriority={
                    index === 0 && previous === null ? "high" : "auto"
                  }
                  onLoad={
                    layer === "pending"
                      ? async ({ currentTarget: image }) => {
                          try {
                            await image.decode();
                            if (image.isConnected) finishHighlight(index, true);
                          } catch {
                            if (image.isConnected)
                              finishHighlight(index, false);
                          }
                        }
                      : undefined
                  }
                  onError={
                    layer === "pending"
                      ? () => finishHighlight(index, false)
                      : undefined
                  }
                />
              </div>
            );
          })}
        </div>
        <div className="wrap hero-content">
          <div className="hero-copy">
            <Eyebrow>Curadoria imobiliária</Eyebrow>
            <h1 id="hero-title">
              Espaços que
              <br />
              <em>inspiram vidas.</em>
            </h1>
            <p>
              Uma seleção de imóveis singulares para quem valoriza
              <br className="wide" /> arquitetura, localização e bem-estar.
            </p>
            <Link className="hero-link" to="/imoveis">
              Explorar imóveis <ArrowUpRight size={16} />
            </Link>
          </div>
          <a className="scroll-hint" href="#busca" aria-label="Ir para a busca">
            <ArrowDown size={14} />
          </a>
          <div className="hero-caption">
            <div
              className="hero-thumbs"
              role="group"
              aria-label="Selecionar destaque"
            >
              {slides.map((item, i) => (
                <button
                  type="button"
                  key={item.id}
                  aria-label={item.title}
                  aria-pressed={active === i}
                  onClick={() => selectHighlight(i)}
                >
                  <img
                    src={`/fotos/${item.id}-144.webp`}
                    alt=""
                    width="72"
                    height="48"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
            <div className="slide-control">
              <span aria-hidden="true">
                {String(active + 1).padStart(2, "0")}
              </span>
              <i />
              <span aria-hidden="true">
                {String(slides.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label="Destaque anterior"
                onClick={() => selectHighlight({ step: -1 })}
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                aria-label="Próximo destaque"
                onClick={() => selectHighlight({ step: 1 })}
              >
                <ChevronRight />
              </button>
            </div>
            <div
              className="hero-caption-text"
              aria-live="polite"
              aria-atomic="true"
            >
              <span className="sr-only">{`Destaque ${active + 1} de ${slides.length}.`}</span>
              <strong>{slide.title}</strong>
              <small>
                <MapPin size={12} />
                {slide.place}
                {property && <> · {property.area} m²</>}
              </small>
              {failed && (
                <span className="hero-photo-error">
                  Não foi possível carregar a próxima foto.
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="wrap search-wrap" id="busca">
        <HeroSearch />
      </div>
      <section className="wrap collection">
        <div className="section-head">
          <div>
            <Eyebrow>Seleção Razera</Eyebrow>
            <h2>Imóveis em destaque</h2>
          </div>
          <Link className="text-link" to="/imoveis">
            Ver todos os imóveis <ArrowRight size={16} />
          </Link>
        </div>
        <div className="tabs">
          {["Todos", "Casas", "Apartamentos", "Coberturas"].map((t, i) => (
            <button
              key={t}
              aria-pressed={filter === t}
              onClick={() => {
                pick(t);
                setOffset(0);
              }}
            >
              {t}
              {i === 0 && data && (
                <small>{data.filter((p) => p.featured).length}</small>
              )}
            </button>
          ))}
        </div>
        {isPending ? (
          <Loading />
        ) : isError ? (
          <Failure retry={refetch} />
        ) : (
          <>
            <div className="cards editorial-cards">
              {picks.slice(offset, offset + 3).map((p, index) => (
                <Card
                  p={p}
                  key={p.slug}
                  sizes={
                    index === 0
                      ? "(max-width:700px) 90vw, min(51vw, 864px)"
                      : "(max-width:700px) 90vw, min(44vw, 740px)"
                  }
                />
              ))}
            </div>
            {picks.length > 3 && (
              <div className="pick-pages">
                <button
                  className="circle"
                  disabled={!offset}
                  onClick={() => setOffset(0)}
                  aria-label="Destaques anteriores"
                >
                  <ChevronLeft size={17} />
                </button>
                <span aria-live="polite">
                  {offset + 1}–{Math.min(offset + 3, picks.length)} de{" "}
                  {picks.length}
                </span>
                <button
                  className="circle"
                  disabled={offset + 3 >= picks.length}
                  onClick={() => setOffset(offset + 3)}
                  aria-label="Mais imóveis em destaque"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </>
        )}
      </section>
      <section className="category-band">
        <div className="wrap">
          <Eyebrow>Por tipologia</Eyebrow>
          <h2>Explore por categoria</h2>
          <div className="category-links">
            {categories.map((c, i) => (
              <Link key={c} to={"/imoveis?tipo=" + encodeURIComponent(c)}>
                <img
                  src={"/fotos/" + [6, 5, 3, 13, 11, 8][i] + "-144.webp"}
                  loading="lazy"
                  width="60"
                  height="44"
                  alt=""
                />
                {c}
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section">
        <Eyebrow>Localizações</Eyebrow>
        <h2>Encontre seu bairro</h2>
        <div className="regions">
          {regions.slice(0, 3).map(([r], i) => (
            <Link key={r} to={"/imoveis?bairro=" + encodeURIComponent(r)}>
              <Picture
                id={[3, 0, 5][i]}
                alt="Arquitetura residencial ilustrativa"
              />
              <span>
                {r}
                <small>
                  {data?.filter((p) => p.location.district === r).length ?? "—"}{" "}
                  imóveis demonstrativos
                </small>
              </span>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap editorial">
        <figure className="editorial-photo">
          <Picture
            id={1}
            sizes="(max-width:700px) 90vw, 48vw"
            alt="Ambiente de estar integrado à arquitetura"
          />
        </figure>
        <div>
          <Eyebrow>Sobre a Razera</Eyebrow>
          <h2>Um olhar atento a cada escolha.</h2>
          <p>
            Do primeiro contato à visita, nossa proposta é ouvir o que importa
            para você e explicar cada etapa da negociação com clareza.
          </p>
          <Link className="text-link" to="/sobre">
            Conheça a Razera <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <div className="owner-cta wrap">
        <h2>Seu imóvel na nossa seleção</h2>
        <Link className="primary" to="/anuncie-seu-imovel">
          Anuncie seu imóvel <ArrowUpRight size={16} />
        </Link>
      </div>
    </>
  );
}
