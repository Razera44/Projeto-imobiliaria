import type { Lead, Mode } from "./leads";
export interface LeadReceipt {
  simulated: true;
}
export interface LeadRepository {
  submit(mode: Mode, values: Lead, signal: AbortSignal): Promise<LeadReceipt>;
}
export const leadRepository: LeadRepository = {
  async submit(_mode, _values, signal) {
    await new Promise<void>((resolve, reject) => {
      const abort = () => {
        clearTimeout(timer);
        reject(new DOMException("Cancelado", "AbortError"));
      };
      const timer = setTimeout(() => {
        signal.removeEventListener("abort", abort);
        resolve();
      }, 280);
      signal.addEventListener("abort", abort, { once: true });
      if (signal.aborted) abort();
    });
    return { simulated: true };
  },
};
