import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "@fontsource/anton/latin-400.css";
import "@fontsource/yesteryear/latin-400.css";
import "./index.css";
import { I18nextProvider } from "react-i18next";
import i18next from "i18next";

import global_en from "./translations/en/global.json";
import global_es from "./translations/es/global.json";

// Spanish by default; `?lang=en` or the visitor's last choice switches it.
const asked = new URLSearchParams(location.search).get("lang");
const lng = (asked ?? localStorage.getItem("lang")) === "en" ? "en" : "es";
document.documentElement.lang = lng;

i18next.init({
  interpolation: { escapeValue: false },
  lng,
  resources: {
    en: {
      global: global_en,
    },
    es: {
      global: global_es,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <I18nextProvider i18n={i18next}>
      <App />
    </I18nextProvider>
  </React.StrictMode>
);
