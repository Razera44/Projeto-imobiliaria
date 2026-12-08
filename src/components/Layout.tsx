import { useEffect, useState } from "react";
import { Heart, Menu, ArrowUpRight } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Brand, Dialog } from "./UI";
import { useSelection } from "../domain/store";
import { brand } from "../domain/config";
const nav = [
  ["Comprar", "/comprar"],
  ["Alugar", "/alugar"],
  ["Sobre", "/sobre"],
  ["Anuncie seu imóvel", "/anuncie-seu-imovel"],
];
export function Header() {
  const [menu, set] = useState(false);
  const [scrolled, scroll] = useState(false);
  const { pathname } = useLocation();
  const n = useSelection((s) => s.favorites.length);
  useEffect(() => {
    const fn = () => scroll(window.scrollY > 30);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <>
      <a className="skip" href="#conteudo">
        Ir para conteúdo
      </a>
      <header className={pathname === "/" && !scrolled ? "over" : ""}>
        <div className="wrap header">
          <Brand />
          <nav aria-label="Principal" className="desktop-nav">
            {nav.map(([l, h]) => (
              <NavLink key={h} to={h}>
                {l}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <NavLink
              className="head-fav"
              to="/favoritos"
              title="Favoritos"
              aria-label={"Favoritos, " + n + " salvos"}
            >
              <Heart size={18} />
              <span>Favoritos</span>
              {n > 0 && <b>{n}</b>}
            </NavLink>
            <NavLink className="contact-btn" to="/contato">
              Fale conosco <ArrowUpRight size={16} />
            </NavLink>
            <button
              type="button"
              className="menu-btn"
              aria-label="Abrir menu"
              aria-haspopup="dialog"
              onClick={() => set(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <Dialog title="Menu" close={() => set(false)}>
          <nav className="menu-links" aria-label="Navegação móvel">
            {[
              ...nav,
              ["Favoritos", "/favoritos"],
              ["Comparar", "/comparar"],
              ["Fale conosco", "/contato"],
            ].map(([l, h]) => (
              <NavLink key={h} onClick={() => set(false)} to={h}>
                {l}
                <ArrowUpRight size={16} />
              </NavLink>
            ))}
          </nav>
        </Dialog>
      )}
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-top">
          <Brand />
          <nav aria-label="Rodapé">
            {[...nav, ["Contato", "/contato"], ["Comparar", "/comparar"]].map(
              ([l, h]) => (
                <Link to={h} key={h}>
                  {l}
                </Link>
              ),
            )}
          </nav>
        </div>
        {brand.email && <a href={"mailto:" + brand.email}>{brand.email}</a>}
        {brand.social && (
          <a href={brand.social} rel="noopener noreferrer">
            Instagram
          </a>
        )}
        {brand.creci && <p>CRECI {brand.creci}</p>}
        <div className="footer-foot">
          <span>
            © {new Date().getFullYear()} {brand.name} · Acervo demonstrativo
          </span>
          <Link to="/privacidade">Privacidade</Link>
          <Link to="/termos">Termos de uso</Link>
        </div>
      </div>
    </footer>
  );
}
