import { useState, useEffect, useCallback, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Expand, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, Picture } from "./UI";
import type { Property } from "../domain/model";
function Carousel({
  p,
  full,
  start = 0,
  onExpand,
}: {
  p: Property;
  full?: boolean;
  start?: number;
  onExpand?: (i: number) => void;
}) {
  const [ref, api] = useEmblaCarousel({
    loop: true,
    startIndex: start,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [index, set] = useState(start);
  const sync = useCallback(() => {
    if (api) set(api.selectedScrollSnap());
  }, [api]);
  useEffect(() => {
    api?.on("select", sync);
    return () => {
      api?.off("select", sync);
    };
  }, [api, sync]);
  const focus = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!full) return;
    const frame = requestAnimationFrame(() =>
      focus.current?.focus({ preventScroll: true }),
    );
    return () => cancelAnimationFrame(frame);
  }, [full]);
  const multi = p.images.length > 1;
  return (
    <div
      ref={focus}
      className="gallery"
      tabIndex={0}
      role="region"
      aria-label="Galeria de fotos"
      aria-roledescription="carrossel"
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        if (event.key === "ArrowRight") api?.scrollNext();
        else api?.scrollPrev();
      }}
    >
      <div className="gallery-main">
        <div className="embla" ref={ref}>
          <div className="embla-track">
            {p.images.map((id, i) => (
              <div key={`${id}-${i}`} aria-hidden={i !== index}>
                <Picture
                  id={id}
                  alt={p.title + ", fotografia ilustrativa " + (i + 1)}
                  loading={i === index ? "eager" : "lazy"}
                  fetchPriority={i === 0 && !full ? "high" : "auto"}
                  sizes={
                    full
                      ? "(max-width:780px) 94vw, min(96vw, 1250px)"
                      : "(max-width:780px) 90vw, 60vw"
                  }
                />
              </div>
            ))}
          </div>
        </div>
        <div className="gallery-tools">
          {multi && (
            <button
              aria-label="Foto anterior"
              onClick={() => api?.scrollPrev()}
            >
              <ChevronLeft />
            </button>
          )}
          <span aria-live="polite" aria-atomic="true">
            <span aria-hidden="true">
              {index + 1} / {p.images.length}
            </span>
            <span className="sr-only">
              Foto {index + 1} de {p.images.length}
            </span>
          </span>
          {multi && (
            <button aria-label="Próxima foto" onClick={() => api?.scrollNext()}>
              <ChevronRight />
            </button>
          )}
          {!full && (
            <button
              aria-label="Ampliar galeria"
              onClick={() => onExpand?.(index)}
            >
              <Expand />
            </button>
          )}
        </div>
      </div>
      <div className="thumbs">
        {p.images.map((id, i) => (
          <button
            key={`${id}-${i}`}
            aria-label={"Mostrar foto " + (i + 1)}
            aria-pressed={i === index}
            onClick={() => api?.scrollTo(i)}
          >
            <img
              src={`/fotos/${id}-144.webp`}
              alt=""
              width="72"
              height="48"
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
export default function Gallery({ p }: { p: Property }) {
  const [full, set] = useState<number | null>(null);
  return (
    <>
      <Carousel p={p} onExpand={set} />
      {full !== null && (
        <Dialog title={p.title} close={() => set(null)}>
          <Carousel p={p} full start={full} />
        </Dialog>
      )}
    </>
  );
}
