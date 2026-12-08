import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./fonts.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "./style.css";
import { propertyDTO } from "./domain/model";
import App from "./App";
const client = new QueryClient();
const root = document.getElementById("root")!;
const seed = document.getElementById("initial-catalog");
if (seed && location.pathname === "/") {
  const parsed = propertyDTO
    .array()
    .safeParse(JSON.parse(seed.textContent || "[]"));
  if (parsed.success) client.setQueryData(["properties"], parsed.data);
}
const app = (
  <React.StrictMode>
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);

if (seed && location.pathname === "/") hydrateRoot(root, app);
else createRoot(root).render(app);
