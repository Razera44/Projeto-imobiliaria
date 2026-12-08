import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
const positions = new Map<string, number>();
export default function RouteScroll() {
  const { pathname, key } = useLocation(),
    kind = useNavigationType();
  const previous = useRef(pathname);
  useEffect(() => {
    const old = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const changed = previous.current !== pathname;
    previous.current = pathname;
    if (changed)
      document.getElementById("conteudo")?.focus({ preventScroll: true });
    const y = kind === "POP" ? positions.get(key) : changed ? 0 : undefined;
    if (y !== undefined) {
      const restore = () => window.scrollTo({ top: y, behavior: "instant" });
      restore();
      const frame = requestAnimationFrame(restore);
      return () => {
        cancelAnimationFrame(frame);
        positions.set(key, scrollY);
        history.scrollRestoration = old;
      };
    }
    return () => {
      positions.set(key, scrollY);
      history.scrollRestoration = old;
    };
  }, [pathname, key, kind]);
  return null;
}
