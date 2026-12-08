import { afterEach, it, expect, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { money, perMeter, propertyDTO } from "../src/domain/model";
import { schema } from "../src/domain/leads";
import { search } from "../src/domain/search";
import { useSelection } from "../src/domain/store";
import { Failure, Loading } from "../src/components/UI";
import raw from "../public/catalogo.json";
afterEach(cleanup);
const data = raw.map((p) => propertyDTO.parse(p));
it("formata reais a partir de centavos", () =>
  expect(money(100000).replace(/\s/g, " ")).toBe("R$ 1.000"));
it("calcula preço por metro quadrado em centavos", () =>
  expect(perMeter({ ...data[0], price: 100000, area: 4 })).toBe(25000));
it("combina finalidade, área, preço e localização", () =>
  expect(
    search(
      data,
      new URLSearchParams(
        "negocio=Comprar&areaMin=410&bairro=Alto+de+Pinheiros&max=5000000",
      ),
    ).map((x) => x.slug),
  ).toEqual(["casa-do-bosque"]));
it("ordena por valores numéricos", () => {
  const a = search(data, new URLSearchParams("ordem=menor"));
  expect(a.map((x) => x.price)).toEqual(
    data.map((x) => x.price).sort((a, b) => a - b),
  );
});
it("recusa imóvel inválido", () =>
  expect(propertyDTO.safeParse({ ...data[0], price: -1 }).success).toBe(false));
it("valida telefone e data de visita", () => {
  const v = {
    name: "Nome Teste",
    phone: "(11) 99999-9999",
    email: "teste@example.com",
    consent: true,
    message: "Agendamento de visita.",
    time: "14:00",
    date: "2099-05-20",
  };
  expect(schema("Agendar visita").safeParse(v).success).toBe(true);
  expect(
    schema("Agendar visita").safeParse({ ...v, date: "2000-01-01" }).success,
  ).toBe(false);
  expect(schema("Contato").safeParse({ ...v, phone: "123" }).success).toBe(
    false,
  );
});
it("persiste favoritos com versão", () => {
  useSelection.getState().toggle("favorites", "casa");
  expect(
    JSON.parse(localStorage.getItem("vertice-selecao") || "{}"),
  ).toMatchObject({ version: 1, state: { favorites: ["casa"] } });
});
it("impõe limite de três e permite substituir", () => {
  const { toggle } = useSelection.getState();
  ["a", "b", "c"].forEach((id) => toggle("compare", id));
  expect(toggle("compare", "d")).toBe(false);
  toggle("compare", "a");
  expect(toggle("compare", "d")).toBe(true);
});
it("anuncia o carregamento", () => {
  render(<Loading />);
  expect(screen.getByRole("status").textContent).toContain("Carregando");
});
it("permite repetir a requisição", () => {
  const retry = vi.fn();
  render(<Failure retry={retry} />);
  fireEvent.click(screen.getByRole("button"));
  expect(retry).toHaveBeenCalledOnce();
});
