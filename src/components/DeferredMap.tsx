import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Property } from "../domain/model";
import { Loading } from "./UI";
const Map = lazy(() => import("./Map"));
export default function DeferredMap({ property }: { property: Property }) {
  const root = useRef<HTMLDivElement>(null),
    [show, setShow] = useState(false);
  const [items] = useState(() => [property]);
  useEffect(() => {
    if (!root.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow(true);
          obs.disconnect();
        }
      },
      { rootMargin: "180px" },
    );
    obs.observe(root.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={root} style={{ minHeight: 360 }}>
      {show ? (
        <Suspense fallback={<Loading />}>
          <Map items={items} />
        </Suspense>
      ) : (
        <button className="secondary" onClick={() => setShow(true)}>
          Abrir mapa da região
        </button>
      )}
    </div>
  );
}
