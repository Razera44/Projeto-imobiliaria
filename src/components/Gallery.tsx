import { useState, useEffect, useCallback, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Expand, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog } from "./UI";
import { photo, type Property } from "../domain/model";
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
  const [ref, api] = useEmblaCarousel({ loop: true, startIndex: start });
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
    if (full) focus.current?.focus();
  }, [full]);
  const multi = p.images.length > 1;
  return (
    <div
      ref={focus}
      className="gallery"
      tabIndex={0}
      role="region"
      aria-label="Galeria de fotos"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") api?.scrollNext();
        if (e.key === "ArrowLeft") api?.scrollPrev();
      }}
    >
      <div className="gallery-main">
        <div className="embla" ref={ref}>
          <div className="embla-track">
            {p.images.map((id, i) => (
              <div key={id}>
                <img
                  loading={i ? "lazy" : "eager"}
                  src={photo(id)}
                  alt={p.title + ", fotografia ilustrativa " + (i + 1)}
                  width="1200"
                  height="800"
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
          <span aria-live="polite">
            {index + 1} / {p.images.length}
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
            key={id}
            aria-label={"Mostrar foto " + (i + 1)}
            aria-pressed={i === index}
            onClick={() => api?.scrollTo(i)}
          >
            <img src={photo(id, 640)} alt="" />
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
