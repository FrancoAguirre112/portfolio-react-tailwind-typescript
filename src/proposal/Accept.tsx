import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { links } from "../data";
import { isEmail, sendMail } from "../mail";
import { totals, usd, type Proposal } from "./types";

type Fields = { name: string; email: string; note: string };

/** Tells Franco which version the client wants. It is a heads-up, not a signature. */
export default function Accept({ proposal: p, chosen }: { proposal: Proposal; chosen: Proposal["options"] }) {
  const [state, setState] = useState<"idle" | "sent" | "failed">("idle");
  const done = useRef<HTMLParagraphElement>(null);
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<Fields>();
  const { once, monthly } = totals(p, chosen);
  const items = [p.base.name, ...chosen.map((o) => o.name)];
  const total = `${usd(once)}${monthly ? ` + ${usd(monthly)} por mes` : ""}`;

  useEffect(() => { if (state === "sent") done.current?.focus(); }, [state]);

  const letter = (note: string) =>
    [`Quiero avanzar con la propuesta para ${p.client}.`, `Incluye: ${items.join(", ")}`, `Total: ${total}`, note.trim() && `Comentario: ${note.trim()}`, `Propuesta: ${p.id}`].filter(Boolean).join("\n");

  const send = async ({ name, email, note }: Fields) => {
    try {
      await sendMail({ name, email, message: letter(note) });
      setState("sent");
    } catch (error) {
      console.error("Error sending email:", error);
      setState("failed");
    }
  };

  if (state === "sent") {
    const { name, email } = getValues();
    return (
      <div className="flex flex-col justify-center border-[1.5px] border-ink bg-folder-green p-6 sm:p-10 print:hidden" role="status">
        <p ref={done} tabIndex={-1} className="display display-md outline-none">Gracias, {name}</p>
        <p className="mt-4 text-xl [overflow-wrap:anywhere]">Ya tengo la elección. Te escribo a {email} para coordinar el inicio.</p>
      </div>
    );
  }

  const field = (name: keyof Fields, problem?: string) => ({
    id: `avanzar-${name}`,
    className: "field",
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `avanzar-${name}-error` : undefined,
    ...register(name, { validate: (v) => !problem || (name === "email" ? isEmail(v) : !!v.trim()) || problem }),
  });
  const error = (name: keyof Fields) => errors[name] && <p id={`avanzar-${name}-error`} className="mt-1.5 font-semibold text-[#b3132b]">{errors[name]?.message}</p>;
  const label = "mb-1.5 block text-lg font-bold";

  return (
    <form noValidate onSubmit={handleSubmit(send)} className="border-[1.5px] border-ink bg-white print:hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 border-b-[1.5px] border-ink bg-sky p-5 sm:px-8">
        <p className="text-lg">{items.join(" + ")}</p>
        <p className="text-xl font-title">{total}</p>
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
        <div><label htmlFor="avanzar-name" className={label}>Nombre</label><input autoComplete="name" {...field("name", "Decime tu nombre")} />{error("name")}</div>
        <div><label htmlFor="avanzar-email" className={label}>Email</label><input type="email" autoComplete="email" {...field("email", "Revisá el email")} />{error("email")}</div>
        <div className="sm:col-span-2"><label htmlFor="avanzar-note" className={label}>Comentario (opcional)</label><textarea rows={3} {...field("note")} /></div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
          <button className="btn w-full sm:w-auto" disabled={isSubmitting}>{isSubmitting ? "Enviando…" : "Quiero avanzar"}</button>
          <p className="text-soft">No es un contrato ni un pago.</p>
        </div>
        {state === "failed" && (
          <p role="alert" className="font-semibold text-[#b3132b] sm:col-span-2">
            No se pudo enviar. <a className="underline" href={`mailto:${links.email}?subject=${encodeURIComponent(`Propuesta para ${p.client}`)}&body=${encodeURIComponent(letter(getValues("note")))}`}>Mandámelo por email</a>.
          </p>
        )}
      </div>
    </form>
  );
}
