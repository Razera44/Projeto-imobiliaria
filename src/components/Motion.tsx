import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// DeferredMotion owns the media query and unmounts this component when it changes.
export default function Motion() {
  const { pathname } = useLocation();
  useGSAP(() => {
    const lenis = new Lenis({ duration: 0.65, anchors: true });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useGSAP(
    () => {
      if (pathname !== "/") return;
      const hero = document.querySelector<HTMLElement>(".hero");
      if (!hero) return;
      const title = hero.querySelector("h1");
      if (title && window.scrollY < 60) {
        SplitText.create(title, {
          type: "lines",
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.lines, {
              y: 16,
              duration: 0.76,
              stagger: 0.08,
              ease: "power3.out",
            }),
        });
        gsap.from(hero.querySelector(".hero-bg"), {
          clipPath: "inset(0 0 3% 0)",
          duration: 0.96,
          ease: "power3.out",
        });
        gsap.from(hero.querySelector(".hero-photo img"), {
          scale: 1.06,
          duration: 1,
        });
        gsap.from(hero.querySelector(".hero-link"), {
          y: 12,
          opacity: 0.1,
          duration: 0.65,
        });
      }
      gsap.to(hero.querySelector(".hero-bg"), {
        yPercent: 3,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      const main = hero.closest("main");
      main
        ?.querySelectorAll(".section-head,.regions,.editorial,.category-links")
        .forEach((section) => {
          gsap.from(section, {
            y: 24,
            opacity: 0,
            duration: 0.65,
            ease: "power2.out",
            scrollTrigger: { trigger: section, start: "top 96%", once: true },
          });
        });
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );
  return null;
}
