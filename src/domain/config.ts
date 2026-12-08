export const brand = {
  name: "VÉRTICE",
  subtitle: "Negócios Imobiliários",
  email: import.meta.env.VITE_EMAIL || "",
  whatsapp: (import.meta.env.VITE_WHATSAPP || "").replace(/\D/g, ""),
  creci: import.meta.env.VITE_CRECI || "",
  social: import.meta.env.VITE_INSTAGRAM || "",
};
export const categories = [
  "Casa",
  "Apartamento",
  "Cobertura",
  "Terreno",
  "Comercial",
  "Condomínio",
] as const;
export const amenities = [
  "Piscina",
  "Churrasqueira",
  "Suíte",
  "Condomínio fechado",
  "Mobiliado",
  "Aceita animais",
  "Acessibilidade",
] as const;
export const regions = [
  ["Jardins", "São Paulo", -23.571, -46.665],
  ["Alphaville", "Barueri", -23.486, -46.86],
  ["Vila Nova Conceição", "São Paulo", -23.593, -46.672],
  ["Alto de Pinheiros", "São Paulo", -23.55, -46.71],
  ["Itamambuca", "Ubatuba", -23.4, -45.01],
  ["Itaim Bibi", "São Paulo", -23.585, -46.68],
] as const;
