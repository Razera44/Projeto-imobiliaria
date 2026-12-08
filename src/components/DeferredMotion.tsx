import { lazy, Suspense, useEffect, useState } from "react";
const Motion = lazy(() => import("./Motion"));
export default function DeferredMotion() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const media = matchMedia(
      "(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 781px)",
    );
    let cancelStart: (() => void) | undefined;
    const update = () => {
      cancelStart?.();
      if (!media.matches) {
        setReady(false);
        return;
      }
      const start = () => setReady(true);
      if ("requestIdleCallback" in window) {
        const id = requestIdleCallback(start, { timeout: 1500 });
        cancelStart = () => cancelIdleCallback(id);
      } else {
        const id = setTimeout(start, 120);
        cancelStart = () => clearTimeout(id);
      }
    };
    update();
    media.addEventListener("change", update);
    return () => {
      cancelStart?.();
      media.removeEventListener("change", update);
    };
  }, []);
  return ready ? (
    <Suspense fallback={null}>
      <Motion />
    </Suspense>
  ) : null;
}
