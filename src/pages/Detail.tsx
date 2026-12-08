import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, ArrowUpRight, Share2, Columns2, Check } from "lucide-react";
import { useProperties } from "../domain/repository";
import { useSelection } from "../domain/store";
import { money, type Property } from "../domain/model";
import { brand } from "../domain/config";
import {
  Breadcrumb,
  Card,
  Dialog,
  Empty,
  Eyebrow,
  Failure,
  FavoriteButton,
  Loading,
} from "../components/UI";
import Gallery from "../components/Gallery";
import LeadForm from "../components/LeadForm";
import DeferredMap from "../components/DeferredMap";
function PropertyDetail({ p, all }: { p: Property; all: Property[] }) {
  const [action, set] = useState<
      "Agendar visita" | "Solicitar informações" | null
    >(null),
    [share, setShare] = useState(false),
    [notice, say] = useState("");
  const { compare, toggle } = useSelection();
  const selected = compare.includes(p.slug);
  const available = p.status === "Disponível";
  const score = (x: Property) =>
    Number(x.location.district === p.location.district) * 3 +
    Number(x.category === p.category) * 2 +
    Number(x.deal === p.deal) +
    Number(Math.abs(x.price - p.price) < p.price * 0.3);
  const similar = all
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
  return (
    <section className="wrap page detail">
      <Breadcrumb current={p.title} />
      <Eyebrow>
        {p.category} · {p.deal === "Comprar" ? "Venda" : "Locação"}
      </Eyebrow>
      <div className="row">
        <h1>{p.title}</h1>
        <FavoriteButton p={p} />
      </div>
      <div className="place">
        <MapPin size={16} />
        {p.location.district}, {p.location.city} · SP
      </div>
      <div className="detail-grid">
        <div>
          <Gallery p={p} />
          <h2>Sobre o imóvel</h2>
          <p>{p.description}</p>
          <dl className="detail-spec">
            {[
              [
                "Área " +
                  (p.category === "Terreno" ? "do terreno" : "construída"),
                p.area + " m²",
              ],
              ["Área total", p.total + " m²"],
              ["Quartos", p.beds],
              ["Suítes", p.suites],
              ["Banheiros", p.baths],
              ["Vagas", p.parking],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {p.features.length > 0 && (
            <>
              <h2>Características</h2>
              <div className="features">
                {p.features.map((f) => (
                  <span key={f}>
                    <Check size={15} />
                    {f}
                  </span>
                ))}
              </div>
            </>
          )}
          <h2>Localização aproximada</h2>
          <p>
            O marcador indica a região de {p.location.district}. Endereço
            ilustrativo.
          </p>
          <DeferredMap property={p} />
        </div>
        <aside className="offer-panel">
          <span className="availability" data-available={available}>
            {p.status}
          </span>
          <p className="offer-label">
            {p.deal === "Alugar" ? "Aluguel mensal" : "Valor de venda"}
          </p>
          <h2>
            {money(p.price)}
            {p.deal === "Alugar" && <small> / mês</small>}
          </h2>
          <dl>
            {[
              ["Código", p.code],
              ["Condomínio", p.fee ? money(p.fee) + " / mês" : "Não se aplica"],
              ["IPTU", money(p.tax) + " / ano"],
            ].map(([k, v]) => (
              <div className="row" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <button
            className="primary"
            disabled={!available}
            onClick={() => set("Agendar visita")}
          >
            Agendar visita <ArrowUpRight size={16} />
          </button>
          <button
            className="secondary"
            onClick={() => set("Solicitar informações")}
          >
            Solicitar informações
          </button>
          {brand.whatsapp && (
            <a
              className="secondary"
              href={"https://wa.me/" + brand.whatsapp}
              target="_blank"
              rel="noopener"
            >
              WhatsApp
            </a>
          )}
          <button
            className="plain"
            onClick={() => {
              const ok = toggle("compare", p.slug);
              say(
                ok
                  ? selected
                    ? "Imóvel removido."
                    : "Imóvel adicionado."
                  : "O limite é de três imóveis. Remova um para continuar.",
              );
            }}
          >
            <Columns2 size={16} />
            {selected ? "Remover da comparação" : "Adicionar à comparação"}
          </button>
          {compare.length > 0 && (
            <Link to="/comparar">Comparar imóveis ({compare.length})</Link>
          )}
          <button className="plain" onClick={() => setShare(true)}>
            <Share2 size={15} />
            Compartilhar imóvel
          </button>
          <small role="status">{notice}</small>
        </aside>
      </div>
      <div className="section">
        <Eyebrow>Na mesma seleção</Eyebrow>
        <h2>Imóveis semelhantes</h2>
        <div className="cards">
          {similar.map((x) => (
            <Card key={x.slug} p={x} />
          ))}
        </div>
      </div>
      <div className="mobile-bar">
        <strong>
          {money(p.price)}
          {p.deal === "Alugar" && <small> / mês</small>}
        </strong>
        <button
          className="primary"
          onClick={() =>
            set(available ? "Agendar visita" : "Solicitar informações")
          }
        >
          {available ? "Agendar visita" : "Solicitar informações"}
        </button>
      </div>
      {action && (
        <Dialog title={action} close={() => set(null)}>
          <LeadForm mode={action} property={p.title} />
        </Dialog>
      )}
      {share && (
        <Dialog title="Compartilhar imóvel" close={() => setShare(false)}>
          <label>
            Link do imóvel
            <input
              readOnly
              value={window.location.href}
              onFocus={(e) => e.target.select()}
            />
          </label>
          <button
            className="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                say("Link copiado.");
                setShare(false);
              } catch {
                say("Selecione e copie o link.");
              }
            }}
          >
            Copiar link
          </button>
          <p role="status">{notice}</p>
        </Dialog>
      )}
    </section>
  );
}
export default function Detail() {
  const { slug } = useParams();
  const q = useProperties();
  if (q.isPending) return <Loading />;
  if (q.isError) return <Failure retry={q.refetch} />;
  const p = q.data.find((x) => x.slug === slug);
  return p ? (
    <PropertyDetail key={p.slug} p={p} all={q.data} />
  ) : (
    <Empty title="Imóvel não encontrado">
      <Link to="/imoveis">Voltar ao catálogo</Link>
    </Empty>
  );
}
