import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);

export default function Motion() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches
    )
      return;
    const lenis = new Lenis({ duration: 0.65, anchors: true });
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      if (pathname === "/") {
        const cards = document.querySelectorAll(".collection .card");
        if (cards.length)
          gsap.from(cards, {
            y: 12,
            stagger: 0.07,
            duration: 0.45,
            scrollTrigger: {
              trigger: ".collection",
              start: "top 82%",
              once: true,
            },
          });
        gsap.to(".hero-bg", {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.utils
          .toArray<HTMLElement>(".regions,.editorial,.category-links")
          .forEach((el) =>
            gsap.from(el, {
              y: 16,
              duration: 0.55,
              scrollTrigger: { trigger: el, start: "top 95%", once: true },
            }),
          );
      }
    });
    return () => ctx.revert();
  }, [pathname]);
  return null;
}
