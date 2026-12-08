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
export default function HeroSearch() {
  const nav = useNavigate();
  const [deal, setDeal] = useState("Comprar"),
    [place, setPlace] = useState(""),
    [type, setType] = useState(""),
    [advanced, setAdvanced] = useState(false),
    [max, setMax] = useState(""),
    [district, setDistrict] = useState("");
  function submit() {
    const q = new URLSearchParams();
    for (const [k, v] of [
      ["cidade", place],
      ["bairro", district],
      ["tipo", type],
      ["max", max],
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
              setDistrict("");
            },
            options: ["Todas as cidades", ...new Set(regions.map((r) => r[1]))],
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
          className="filter-more"
          type="button"
          aria-label="Refinar busca por bairro e preço"
          title="Bairro e preço"
          onClick={() => setAdvanced(true)}
        >
          <SlidersHorizontal size={18} />
        </button>
        <button className="primary">
          <Search size={17} />
          Buscar imóveis
        </button>
      </form>
      {advanced && (
        <Dialog title="Refinar busca" close={() => setAdvanced(false)}>
          <label>
            Bairro
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              <option value="">Todos os bairros</option>
              {regions
                .filter((r) => !place || r[1] === place)
                .map((r) => (
                  <option key={r[0]}>{r[0]}</option>
                ))}
            </select>
          </label>
          <label>
            Preço máximo (R$)
            <input
              type="number"
              min="0"
              value={max}
              onChange={(e) => setMax(e.target.value)}
            />
          </label>
          <button className="primary" onClick={() => setAdvanced(false)}>
            Aplicar
          </button>
        </Dialog>
      )}
    </>
  );
}
