import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  KeyRound,
  MapPin,
  House,
  Search,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";
import { categories, regions } from "../domain/config";
import { Dialog } from "./UI";
const emptyFilters = { max: "", district: "" };
const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const cities = [...new Set(regions.map((region) => region[1]))];

export default function HeroSearch() {
  const nav = useNavigate();
  const [deal, setDeal] = useState("Comprar"),
    [place, setPlace] = useState(""),
    [type, setType] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [draft, setDraft] = useState<typeof filters | null>(null);
  const [invalidPrice, setInvalidPrice] = useState(false);
  function submit() {
    const q = new URLSearchParams();
    for (const [k, v] of [
      ["cidade", place],
      ["bairro", filters.district],
      ["tipo", type],
      ["max", filters.max],
    ])
      if (v) q.set(k, v);
    nav(
      (deal === "Comprar" ? "/comprar" : "/alugar") + (q.size ? "?" + q : ""),
    );
  }
  return (
    <>
      <form
        className="hero-search"
        role="search"
        aria-label="Buscar imóveis"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {[
          {
            label: "Finalidade",
            Icon: KeyRound,
            val: deal,
            set: setDeal,
            options: ["Comprar", "Alugar"],
          },
          {
            label: "Localização",
            Icon: MapPin,
            val: place,
            set: (v: string) => {
              setPlace(v);
              setFilters((current) => ({ ...current, district: "" }));
            },
            options: ["Todas as cidades", ...cities],
          },
          {
            label: "Tipo de imóvel",
            Icon: House,
            val: type,
            set: setType,
            options: ["Todos os tipos", ...categories],
          },
        ].map(({ label, Icon, val, set, options }, index) => (
          <label key={label} className="search-field">
            <Icon size={19} />
            <span>
              <small>{label}</small>
              <select
                aria-label={label}
                value={val}
                onChange={(e) => set(e.target.value)}
              >
                {options.map((o, i) => (
                  <option key={o} value={index && i === 0 ? "" : o}>
                    {o}
                  </option>
                ))}
              </select>
            </span>
            <ChevronDown size={14} />
          </label>
        ))}
        <button
          className="secondary filter-more"
          type="button"
          aria-haspopup="dialog"
          aria-describedby="hero-selected-filters"
          onClick={() => {
            setInvalidPrice(false);
            setDraft(filters);
          }}
        >
          <SlidersHorizontal size={18} />
          Bairro e preço
        </button>
        <button type="submit" className="primary">
          <Search size={17} />
          Buscar imóveis
        </button>
      </form>
      <div className="hero-filters">
        <span id="hero-selected-filters" role="status">
          {filters.district}
          {filters.district && filters.max && " · "}
          {filters.max && `Até ${currency.format(Number(filters.max))}`}
        </span>
        {(filters.district || filters.max) && (
          <button
            type="button"
            className="text-link"
            onClick={() => setFilters(emptyFilters)}
          >
            Limpar bairro e preço
          </button>
        )}
      </div>
      {draft && (
        <Dialog title="Refinar busca" close={() => setDraft(null)}>
          <form
            className="hero-filter-form"
            onSubmit={(event) => {
              event.preventDefault();
              setFilters(draft);
              setDraft(null);
            }}
          >
            <div className="fields">
              <label>
                <span id="hero-district-label">Bairro</span>
                <select
                  aria-labelledby="hero-district-label"
                  value={draft.district}
                  onChange={(event) =>
                    setDraft({ ...draft, district: event.target.value })
                  }
                >
                  <option value="">Todos os bairros</option>
                  {regions
                    .filter((region) => !place || region[1] === place)
                    .map(([district]) => (
                      <option key={district}>{district}</option>
                    ))}
                </select>
              </label>
              <label>
                <span id="hero-price-label">Preço máximo (R$)</span>
                <input
                  aria-labelledby="hero-price-label"
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.max}
                  aria-invalid={invalidPrice}
                  aria-describedby={
                    invalidPrice ? "hero-price-error" : undefined
                  }
                  onInvalid={() => setInvalidPrice(true)}
                  onChange={(event) => {
                    setInvalidPrice(false);
                    setDraft({ ...draft, max: event.target.value });
                  }}
                />
                {invalidPrice && (
                  <small id="hero-price-error" role="alert">
                    Informe um preço não negativo, com até duas casas decimais.
                  </small>
                )}
              </label>
            </div>
            <button type="submit" className="primary">
              Aplicar
            </button>
          </form>
        </Dialog>
      )}
    </>
  );
}
