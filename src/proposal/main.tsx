import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/anton/latin-400.css";
import "@fontsource/yesteryear/latin-400.css";
import "../index.css";
import "./proposal.css";
import { links } from "../data";
import ProposalPage from "./ProposalPage";
import type { Proposal } from "./types";

const id = location.pathname.split("/").filter(Boolean)[1] ?? "";

function App() {
  const [state, setState] = useState<Proposal | "loading" | "missing" | "failed">("loading");

  const load = () => {
    setState("loading");
    fetch(`/api/propuesta?id=${encodeURIComponent(id)}`)
      .then(async (r) => setState(r.ok ? { ...(await r.json()), id } : r.status === 404 ? "missing" : "failed"))
      .catch(() => setState("failed"));
  };
  useEffect(load, []);

  if (state === "loading") return <p role="status" className="grid min-h-screen place-items-center text-xl font-semibold">Abriendo la propuesta…</p>;
  if (typeof state === "object") return <ProposalPage proposal={state} />;

  return (
    <main className="wrap flex min-h-screen max-w-[52rem] flex-col justify-center py-20">
      <h1 className="display display-md">{state === "missing" ? "No encuentro esa propuesta" : "No se pudo abrir"}</h1>
      <p className="mt-5 text-xl">
        {state === "missing" ? "Puede que el link esté incompleto. Escribime y te lo paso de nuevo: " : "Parece un problema de conexión. Si sigue igual, escribime: "}
        <a className="font-bold underline decoration-2 underline-offset-4 [overflow-wrap:anywhere]" href={`mailto:${links.email}`}>{links.email}</a>
      </p>
      {state === "failed" && <button type="button" className="btn mt-8 w-fit" onClick={load}>Probar de nuevo</button>}
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
