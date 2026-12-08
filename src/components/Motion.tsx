import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);

export default function Motion() {
  const { pathname } = useLocation();
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 781px)",
      () => {
        const lenis = new Lenis({ duration: 0.65, anchors: true });
        const tick = (time: number) => lenis.raf(time * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      },
    );
    return () => media.revert();
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 781px)",
      () => {
        const ctx = gsap.context(() => {
          if (window.scrollY < 60) {
            gsap
              .timeline({ defaults: { duration: 0.48, ease: "power2.out" } })
              .from(
                ".hero-photo[data-layer='current'] img",
                { scale: 1.025, duration: 0.65 },
                0,
              )
              .from(
                ".hero-copy .eyebrow, .hero-copy h1",
                { y: 9, stagger: 0.04 },
                0.03,
              )
              .from(".hero-copy p", { y: 7, opacity: 0.85 }, 0.11)
              .from(".hero-link", { y: 5, opacity: 0.9 }, 0.16)
              .from(".hero-caption", { y: 5, opacity: 0.9 }, 0.21)
              .from(".hero-search", { y: 7 }, 0.25);
          }
          gsap.utils.toArray<HTMLElement>(".collection").forEach((section) => {
            const cards = section.querySelectorAll(".card");
            if (cards.length) {
              gsap.from(cards, {
                y: 12,
                stagger: 0.07,
                duration: 0.45,
                scrollTrigger: {
                  trigger: section,
                  start: "top 82%",
                  once: true,
                },
              });
            }
          });
          gsap.to(".hero-bg", {
            yPercent: 3,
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
            .forEach((section) =>
              gsap.from(section, {
                y: 12,
                duration: 0.45,
                scrollTrigger: {
                  trigger: section,
                  start: "top 95%",
                  once: true,
                },
              }),
            );
        });
        return () => ctx.revert();
      },
    );
    return () => media.revert();
  }, [pathname]);
  return null;
}
