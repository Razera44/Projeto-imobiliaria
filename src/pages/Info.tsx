import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Breadcrumb, Eyebrow, Picture } from "../components/UI";
import LeadForm from "../components/LeadForm";
import { brand } from "../domain/config";
const info: Record<string, [string, string, string]> = {
  "/contato": [
    "Atendimento",
    "Fale conosco",
    "Conte o que procura e quais detalhes fazem diferença para você.",
  ],
  "/anuncie-seu-imovel": [
    "Para proprietários",
    "Anuncie seu imóvel",
    "Apresente seu imóvel à nossa curadoria. Comece pela localização, tipologia e pelos detalhes do espaço.",
  ],
  "/sobre": [
    "A Vértice",
    "Um olhar sobre o morar",
    "Cada imóvel reúne escolhas de arquitetura, relações com o entorno e possibilidades de vida. Nossa curadoria parte desse encontro.",
  ],
  "/privacidade": [
    "Institucional",
    "Política de privacidade",
    "Como os dados são tratados nesta plataforma demonstrativa.",
  ],
  "/termos": [
    "Institucional",
    "Termos de uso",
    "Condições para explorar o catálogo e utilizar as ferramentas da plataforma.",
  ],
};
export default function Info() {
  const { pathname } = useLocation();
  const d = info[pathname];
  if (!d)
    return (
      <section className="wrap page">
        <Eyebrow>Erro 404</Eyebrow>
        <h1>Página não encontrada</h1>
        <p>O endereço pode ter mudado. O catálogo continua disponível.</p>
        <Link className="primary" to="/imoveis">
          Explorar imóveis <ArrowRight size={16} />
        </Link>
      </section>
    );
  const form = ["/contato", "/anuncie-seu-imovel"].includes(pathname);
  return (
    <section className="wrap page">
      <Breadcrumb current={d[1]} />
      <div className={form ? "split form-page" : "info-body"}>
        <div>
          <Eyebrow>{d[0]}</Eyebrow>
          <h1>{d[1]}</h1>
          <p className="intro">{d[2]}</p>
          {form && (
            <Picture
              id={pathname === "/contato" ? 5 : 6}
              alt="Arquitetura residencial ilustrativa"
            />
          )}
        </div>
        {form ? (
          <div className="form-box">
            <LeadForm
              key={pathname}
              mode={pathname === "/contato" ? "Contato" : "Anunciar imóvel"}
            />
          </div>
        ) : pathname === "/sobre" ? (
          <>
            <Picture
              id={2}
              alt="Residência de arquitetura contemporânea entre árvores"
            />
            <h2>Escuta e transparência</h2>
            <p>
              Nosso ponto de partida é entender rotinas, prioridades e o
              contexto de cada bairro. A seleção valoriza plantas funcionais,
              entrada de luz e a relação entre espaços internos e externos.
            </p>
            <h2>Segurança em cada etapa</h2>
            <p>
              Uma negociação exige verificar documentação, custos e condições
              antes de assumir compromissos. O atendimento proposto organiza
              essas informações para apoiar uma decisão consciente.
            </p>
            <Link className="primary" to="/contato">
              Fale conosco <ArrowRight size={16} />
            </Link>
          </>
        ) : pathname === "/privacidade" ? (
          <>
            <h2>Favoritos e comparação</h2>
            <p>
              O navegador guarda apenas os identificadores dos imóveis
              escolhidos no armazenamento local. Você pode removê-los nas
              páginas de favoritos e comparação ou apagando os dados do site.
            </p>
            <h2>Formulários</h2>
            <p>
              Nome, e-mail, telefone e preferências ficam na memória da página
              durante a simulação. Ao sair do formulário os dados são
              descartados. Não há recebimento por um corretor.
            </p>
            <h2>Mapas e hospedagem</h2>
            <p>
              O mapa regional usa limites municipais distribuídos com a
              aplicação. A hospedagem pode registrar dados técnicos de acesso,
              incluindo o endereço IP.
            </p>
            {brand.email && <p>Contato para privacidade: {brand.email}</p>}
          </>
        ) : (
          <>
            <h2>Catálogo demonstrativo</h2>
            <p>
              Imóveis, valores, disponibilidade e localizações são fictícios. As
              fotografias são ilustrativas. Nenhum anúncio constitui uma oferta
              comercial.
            </p>
            <h2>Visitas e propostas</h2>
            <p>
              Os formulários simulam o atendimento. A escolha de um horário não
              reserva uma visita e o envio não cria compromisso de compra, venda
              ou locação.
            </p>
            <h2>Conteúdo e utilização</h2>
            <p>
              Explore o acervo para avaliar a experiência. Os direitos das
              fotografias pertencem aos respectivos autores.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
