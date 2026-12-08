import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { useSelection } from "../domain/store";
export default function Toast() {
  const [message, set] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const unsub = useSelection.subscribe((next, prev) => {
      if (next.favorites === prev.favorites) return;
      set(
        next.favorites.length > prev.favorites.length
          ? "Imóvel salvo nos favoritos."
          : "Imóvel removido dos favoritos.",
      );
      clearTimeout(timer);
      timer = setTimeout(() => set(""), 2800);
    });
    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, []);
  return (
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      {message && (
        <div className="toast">
          <Check size={15} />
          {message}
          <button aria-label="Dispensar aviso" onClick={() => set("")}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
