// Usado só pelo build (plugin `prerender` em vite.config.ts): gera o HTML inicial da LP.
import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

export function render(): string {
  return renderToString(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
