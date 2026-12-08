import { useState } from "react";
import { amenities, categories, regions } from "../domain/config";
import { Dialog } from "./UI";
export const labels = {
  negocio: "Finalidade",
  cidade: "Cidade",
  bairro: "Bairro",
  tipo: "Tipo de imóvel",
  min: "Preço mínimo (R$)",
  max: "Preço máximo (R$)",
  areaMin: "Área mínima (m²)",
  areaMax: "Área máxima (m²)",
  quartos: "Quartos",
  banheiros: "Banheiros",
  vagas: "Vagas",
  item: "Característica",
} as const;

export function isFilter(key: string): key is keyof typeof labels {
  return Object.hasOwn(labels, key);
}

export function clearFilters(params: URLSearchParams) {
  const next = new URLSearchParams(params);
  for (const key of Object.keys(labels)) next.delete(key);
  next.delete("pagina");
  return next;
}

export default function Filters({
  initial,
  close,
  apply,
  fixed,
}: {
  initial: URLSearchParams;
  close: () => void;
  apply: (q: URLSearchParams) => void;
  fixed: boolean;
}) {
  const [q, set] = useState(new URLSearchParams(initial));
  const change = (k: string, v: string) => {
    const n = new URLSearchParams(q);
    if (v) n.set(k, v);
    else n.delete(k);
    if (k === "cidade") n.delete("bairro");
    set(n);
  };
  const choices: Record<string, readonly string[]> = {
    negocio: ["Comprar", "Alugar"],
    cidade: [...new Set(regions.map((r) => r[1]))],
    bairro: regions
      .filter((r) => !q.get("cidade") || r[1] === q.get("cidade"))
      .map((r) => r[0]),
    tipo: categories,
  };
  const invalid = ["min,max", "areaMin,areaMax"].some((pair) => {
    const [a, b] = pair.split(",");
    return !!q.get(b) && Number(q.get(a)) > Number(q.get(b));
  });
  return (
    <Dialog close={close} title="Filtros de busca">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!invalid) {
            apply(q);
            close();
          }
        }}
      >
        <div className="fields">
          {Object.entries(labels)
            .filter(([k]) => k !== "item" && !(fixed && k === "negocio"))
            .map(([k, l]) => (
              <label key={k}>
                {l}
                {choices[k] ? (
                  <select
                    aria-label={l}
                    value={q.get(k) || ""}
                    onChange={(e) => change(k, e.target.value)}
                  >
                    <option value="">Qualquer</option>
                    {q.has(k) && !choices[k].includes(q.get(k) ?? "") && (
                      <option>{q.get(k)}</option>
                    )}
                    {choices[k].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    min="0"
                    type="number"
                    step={
                      k === "min" || k === "max"
                        ? "0.01"
                        : k.startsWith("area")
                          ? "any"
                          : "1"
                    }
                    placeholder="Sem limite"
                    value={q.get(k) || ""}
                    onChange={(e) => change(k, e.target.value)}
                  />
                )}
              </label>
            ))}
        </div>
        <fieldset>
          <legend>Características</legend>
          <div className="checks">
            {amenities.map((a) => (
              <label key={a}>
                <input
                  type="checkbox"
                  checked={q.getAll("item").includes(a)}
                  onChange={(e) => {
                    const n = new URLSearchParams(q);
                    if (e.target.checked) n.append("item", a);
                    else n.delete("item", a);
                    set(n);
                  }}
                />
                {a}
              </label>
            ))}
          </div>
        </fieldset>
        {invalid && (
          <p role="alert">O máximo precisa ser maior ou igual ao mínimo.</p>
        )}
        <div className="catalog-filter-actions">
          <button
            type="button"
            className="secondary"
            onClick={() => set(clearFilters(q))}
          >
            Limpar seleção
          </button>
          <button type="submit" className="primary" disabled={invalid}>
            Aplicar filtros
          </button>
        </div>
      </form>
    </Dialog>
  );
}
