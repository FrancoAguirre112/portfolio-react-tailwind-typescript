import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as emailjs from "@emailjs/browser";
import { folders, links, NEEDS, STAGES, type Need, type Stage } from "../data";
import { FolderShape, Window } from "./Bits";

// EmailJS browser keys: public by design, the same ones the 2023 site used.
const EMAILJS_PUBLIC_KEY = "jOdtogFBAAzKkhV3O";
const EMAILJS_SERVICE_ID = "portfolio_contact_1";
const EMAILJS_TEMPLATE_ID = "portfolio_message";

const STEPS = ["need", "stage", "details", "person"] as const;
const WHEN = ["soon", "months", "unsure"] as const;
type Fields = { name: string; email: string; message: string; link: string };

export default function ContactForm({
  need,
  onNeed,
  onSent,
  onYes,
  onNo,
}: {
  /** `at` changes when a folder picks the need, which starts the form on its second step. */
  need: { id: Need; at: number } | null;
  onNeed: (id: Need) => void;
  onSent: () => void;
  onYes: () => void;
  onNo: () => void;
}) {
  const [t] = useTranslation("global");
  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<Stage>();
  const [when, setWhen] = useState<(typeof WHEN)[number]>();
  const [state, setState] = useState<"idle" | "sent" | "failed">("idle");
  const [copied, setCopied] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const { register, handleSubmit, getValues, trigger, formState: { errors, isSubmitting } } = useForm<Fields>();

  const go = (to: number) => { moved.current = true; setStep(to); };

  useEffect(() => {
    if (need?.at) go(1);
  }, [need?.at]);

  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [step, state]);

  /** One line per answer, with the same words the visitor read. */
  const answers = () => {
    const { message, link } = getValues();
    return [
      { key: "need", at: 0, value: need && t(`contact.need.options.${need.id}`) },
      { key: "stage", at: 1, value: stage && t(`contact.stage.options.${stage}`) },
      { key: "message", at: 2, value: message?.trim() },
      { key: "link", at: 2, value: link?.trim() },
      { key: "when", at: 2, value: when && t(`contact.details.whenOptions.${when}`) },
    ].filter((a) => a.value);
  };
  const letter = () =>
    [...answers().map((a) => `${t(`contact.summary.${a.key}`)}: ${a.value}`), `${t("contact.summary.language")}: ${t("contact.summary.languageValue")}`].join("\n");

  const send = async ({ name, email }: Fields) => {
    setState("idle");
    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, { name, email, message: letter() }, EMAILJS_PUBLIC_KEY);
      moved.current = true;
      setState("sent");
      onSent();
    } catch (error) {
      console.error("Error sending email:", error);
      setState("failed");
      onNo();
    }
  };

  const field = (name: keyof Fields) => ({
    id: `contact-${name}`,
    className: "field",
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    ...register(name, {
      validate: (v) => name === "link" || (name === "email" ? /^\S+@\S+\.\S+$/.test(v.trim()) : !!v.trim()) || t(`contact.errors.${name}`),
    }),
  });
  const problem = (name: keyof Fields) =>
    errors[name] && <p id={`contact-${name}-error`} className="mt-1.5 font-semibold text-[#b3132b]">{errors[name]?.message}</p>;
  const label = (name: keyof Fields, text: string) => <label htmlFor={`contact-${name}`} className="mb-1.5 block text-lg font-bold">{t(text)}</label>;

  const frame = "min-h-[36rem]";

  if (state === "sent") {
    const { name, email } = getValues();
    return (
      <Window name={t("contact.summary.title")} className={frame} body="flex flex-col justify-center bg-folder-green p-6 sm:p-12">
        <div role="status">
          <h3 ref={heading} tabIndex={-1} className="display display-md outline-none">
            <span className="script" style={{ "--under": "#b4dd86" } as React.CSSProperties}>{t("contact.done.script", { name })} </span>
            {t("contact.done.title")}
          </h3>
          <p className="mt-5 text-xl [overflow-wrap:anywhere] lg:text-2xl">{t("contact.done.text", { name, email })}</p>
        </div>
        <a href="#trabajos" className="link mt-4 w-fit text-lg">{t("contact.done.more")}</a>
      </Window>
    );
  }

  const option = (on: boolean) =>
    `flex min-h-[4.25rem] items-center gap-4 border-[1.5px] border-ink px-4 py-3 text-left text-lg font-bold leading-snug transition-colors duration-200 hover:bg-sky ${on ? "bg-sky" : "bg-white"}`;
  const back = step > 0 && <button type="button" className="link text-lg" onClick={() => go(step - 1)}>{t("contact.back")}</button>;

  return (
    <Window name={t("contact.summary.title")} className={frame} body="flex flex-col p-5 sm:p-8 lg:p-10">
      <p className="font-semibold">{t("contact.progress", { n: step + 1, total: STEPS.length })}</p>
      <div className="mt-2.5 grid grid-cols-4 gap-1.5" aria-hidden>
        {STEPS.map((s, i) => (
          <span key={s} className="h-2 overflow-hidden rounded-full bg-line">
            <span className={`block h-full origin-left rounded-full bg-blue transition-transform duration-300 ease-out ${i <= step ? "" : "scale-x-0"}`} />
          </span>
        ))}
      </div>
      <form
        noValidate
        className="flex flex-1 flex-col"
        onSubmit={async (e) => {
          e.preventDefault();
          if (step === 3) return void handleSubmit(send, onNo)(e);
          if (await trigger("message", { shouldFocus: true })) { onYes(); go(3); } else onNo();
        }}
      >
        <h3 ref={heading} tabIndex={-1} className="display mb-6 mt-7 text-[clamp(1.9rem,3vw,2.9rem)] outline-none">{t(`contact.${STEPS[step]}.title`)}</h3>

        {step === 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {NEEDS.map((n) => (
              <button key={n} type="button" aria-pressed={need?.id === n} className={`${option(need?.id === n)} last:sm:col-span-2`} onClick={() => { onNeed(n); onYes(); go(1); }}>
                <FolderShape color={folders.find((f) => f.id === n)?.color ?? "#d8d5d0"} className="w-12 shrink-0" />
                {t(`contact.need.options.${n}`)}
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-3 sm:auto-rows-[minmax(7.5rem,auto)] sm:grid-cols-2">
            {STAGES.map((s) => (
              <button key={s} type="button" aria-pressed={stage === s} className={`${option(stage === s)} sm:text-xl`} onClick={() => { setStage(s); onYes(); go(2); }}>
                {t(`contact.stage.options.${s}`)}
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-1 flex-col gap-6">
            <div className="flex flex-1 flex-col">
              {label("message", "contact.details.message")}
              <textarea rows={4} placeholder={t("contact.details.messagePlaceholder")} {...field("message")} className="field flex-1" />
              {problem("message")}
            </div>
            <div>
              {label("link", "contact.details.link")}
              <input inputMode="url" autoComplete="url" placeholder={t("contact.details.linkPlaceholder")} {...field("link")} />
            </div>
            <div role="group" aria-labelledby="contact-when">
              <p id="contact-when" className="mb-2 text-lg font-bold">{t("contact.details.when")}</p>
              <div className="flex flex-wrap gap-2">
                {WHEN.map((w) => (
                  <button key={w} type="button" aria-pressed={when === w} onClick={() => setWhen(when === w ? undefined : w)}
                    className="min-h-[2.75rem] rounded-full border-[1.5px] border-ink bg-white px-4 font-bold transition-colors duration-200 hover:bg-sky aria-pressed:bg-ink aria-pressed:text-white">
                    {t(`contact.details.whenOptions.${w}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-6">
            <dl className="border-y-[1.5px] border-line">
              {answers().map((a) => (
                <div key={a.key} className="flex items-center gap-x-4 border-line [&+&]:border-t-[1.5px]">
                  <dt className="w-24 shrink-0 text-soft sm:w-28">{t(`contact.summary.${a.key}`)}</dt>
                  <dd className="min-w-0 flex-1 truncate font-semibold">{a.value}</dd>
                  <dd><button type="button" className="link" aria-label={`${t("contact.summary.edit")}: ${t(`contact.summary.${a.key}`)}`} onClick={() => go(a.at)}>{t("contact.summary.edit")}</button></dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>{label("name", "contact.person.name")}<input autoComplete="name" {...field("name")} />{problem("name")}</div>
              <div>{label("email", "contact.person.email")}<input type="email" autoComplete="email" {...field("email")} />{problem("email")}</div>
            </div>
            <p>{t("contact.person.note")}</p>
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-7">
          {step > 1 && <button className="btn max-sm:w-full" disabled={isSubmitting}>{t(step === 2 ? "contact.next" : isSubmitting ? "contact.person.sending" : "contact.person.submit")}</button>}
          {back}
        </div>
        {state === "failed" && step === 3 && (
          <div role="alert" className="mt-5">
            <p className="font-semibold text-[#b3132b]">{t("contact.errors.failed")} <a className="underline [overflow-wrap:anywhere]" href={`mailto:${links.email}`}>{links.email}</a>.</p>
            <button type="button" className="link" onClick={() => navigator.clipboard.writeText(letter()).then(() => setCopied(true))}>{t(copied ? "contact.errors.copied" : "contact.errors.copy")}</button>
          </div>
        )}
      </form>
    </Window>
  );
}
