import { z } from "zod";
export const modes = [
  "Contato",
  "Agendar visita",
  "Solicitar informações",
  "Anunciar imóvel",
] as const;
export type Mode = (typeof modes)[number];
export const today = () => {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export const schema = (mode: Mode) =>
  z
    .object({
      name: z.string().trim().min(3, "Informe seu nome completo.").max(100),
      email: z.email("Informe um e-mail válido."),
      phone: z
        .string()
        .regex(
          /^(?:\+?55\s?)?\(?[1-9]\d\)?\s?9?\d{4}[- ]?\d{4}$/,
          "Informe um telefone com DDD.",
        ),
      message: z
        .string()
        .trim()
        .min(10, "Escreva pelo menos 10 caracteres.")
        .max(1500, "Limite de 1.500 caracteres."),
      consent: z.boolean().refine(Boolean, "Confirme que leu a política."),
      date: z.string().optional(),
      time: z.string().optional(),
      city: z.string().optional(),
      category: z.string().optional(),
    })
    .superRefine((v, c) => {
      const issue = (path: string, message: string) =>
        c.addIssue({ code: "custom", path: [path], message });
      if (mode === "Agendar visita") {
        if (
          !v.date ||
          !z.iso.date().safeParse(v.date).success ||
          v.date < today()
        )
          issue("date", "Escolha uma data de hoje em diante.");
        if (!["09:00", "11:00", "14:00", "16:00"].includes(v.time || ""))
          issue("time", "Escolha um horário.");
      }
      if (mode === "Anunciar imóvel") {
        if (!v.city?.trim()) issue("city", "Informe a cidade.");
        if (!v.category) issue("category", "Selecione o tipo.");
      }
    });
export type Lead = z.infer<ReturnType<typeof schema>>;
export type VisitRequest = Lead & { date: string; time: string };
