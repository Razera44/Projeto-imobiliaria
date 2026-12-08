import { lazy, Suspense, useEffect, useState } from "react";
const Motion = lazy(() => import("./Motion"));
export default function DeferredMotion() {
  const [ready, set] = useState(false);
  useEffect(() => {
    if (
      matchMedia(
        "(prefers-reduced-motion:reduce), (pointer:coarse), (max-width:780px)",
      ).matches
    )
      return;
    const start = () => set(true);
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(start, { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(start, 120);
    return () => clearTimeout(id);
  }, []);
  return ready ? (
    <Suspense fallback={null}>
      <Motion />
    </Suspense>
  ) : null;
}
