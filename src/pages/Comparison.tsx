import { Link } from "react-router-dom";
import { useSelection } from "../domain/store";
import { useProperties } from "../domain/repository";
import { money, perMeter, photo, type Property } from "../domain/model";
import { Breadcrumb, Empty, Eyebrow, Failure, Loading } from "../components/UI";
const rows: [string, (p: Property) => string | number][] = [
  ["Finalidade", (p) => p.deal],
  ["Preço", (p) => money(p.price)],
  ["Área", (p) => p.area + " m²"],
  ["Preço por m²", (p) => money(perMeter(p))],
  ["Quartos", (p) => p.beds],
  ["Banheiros", (p) => p.baths],
  ["Garagem", (p) => p.parking],
  ["Localização", (p) => p.location.district + ", " + p.location.city],
  ["Condomínio", (p) => (p.fee ? money(p.fee) : "Não se aplica")],
  ["Características", (p) => p.features.join(", ") || "Nenhuma informada"],
];
export default function Comparison() {
  const { compare, toggle } = useSelection();
  const q = useProperties();
  const items = (q.data || []).filter((p) => compare.includes(p.slug));
  return (
    <section className="wrap page">
      <Breadcrumb current="Comparação" />
      <Eyebrow>Seleção pessoal</Eyebrow>
      <h1>Compare imóveis</h1>
      <p>
        Consulte até três imóveis lado a lado. A indicação “Difere” marca
        características com valores diferentes.
      </p>
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <Failure retry={q.refetch} />
      ) : (
        <>
          {items.length < 3 && (
            <label className="add-compare">
              Adicionar imóvel
              <select
                value=""
                onChange={(e) => toggle("compare", e.target.value)}
              >
                <option value="">Escolha no catálogo</option>
                {q.data
                  .filter((p) => !compare.includes(p.slug))
                  .map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.title}
                    </option>
                  ))}
              </select>
            </label>
          )}
          {items.length ? (
            <div
              className="table-scroll"
              tabIndex={0}
              aria-label="Tabela de comparação"
            >
              <table>
                <caption
                  className="compare-scroll-hint"
                  hidden={items.length < 2}
                >
                  Deslize a tabela para ver mais imóveis.
                </caption>
                <thead>
                  <tr>
                    <th>Imóveis</th>
                    {items.map((p) => (
                      <th key={p.slug}>
                        <img src={photo(p.images[0], 640)} alt="" />
                        <Link to={"/imoveis/" + p.slug}>{p.title}</Link>
                        <button onClick={() => toggle("compare", p.slug)}>
                          Remover
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([label, value]) => {
                    const values = items.map(value);
                    const different = new Set(values).size > 1;
                    return (
                      <tr
                        key={label}
                        className={different ? "different" : undefined}
                      >
                        <th scope="row">
                          {label}
                          {different && (
                            <span className="difference-label">Difere</span>
                          )}
                        </th>
                        {items.map((property, index) => (
                          <td key={property.slug}>{values[index]}</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="Sua comparação começa aqui">
              <p>
                Escolha um imóvel acima para consultar suas características.
              </p>
            </Empty>
          )}
          {compare
            .filter((id) => !items.some((p) => p.slug === id))
            .map((id) => (
              <button key={id} onClick={() => toggle("compare", id)}>
                Remover imóvel indisponível · {id}
              </button>
            ))}
        </>
      )}
    </section>
  );
}
