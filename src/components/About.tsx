import { useTranslation } from "react-i18next";
import seated from "../assets/franco-sentado.webp";
import { codeTools, designTools, links, logo } from "../data";
import { Title, Window } from "./Bits";

export default function About() {
  const [t] = useTranslation("global");
  return (
    <section className="section overflow-hidden" aria-labelledby="about-title">
      <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div data-rise className="order-2 pt-24 sm:pt-32 lg:sticky lg:top-[var(--nav)] lg:order-none lg:self-start lg:pt-44">
          <Window name="" className="!overflow-visible" body="rounded-b-[6px] bg-folder-yellow">
            <img src={seated} alt="" width={1027} height={1300} loading="lazy" className="mx-auto -mt-32 w-[84%] max-w-[31rem] sm:-mt-44" />
          </Window>
        </div>
        <div>
          <Title id="about-title" script={t("about.script")}>{t("about.title")}</Title>
          <div className="mt-6 max-w-[44ch] space-y-4 text-pretty text-xl leading-relaxed lg:text-[1.4rem] lg:leading-relaxed">
            <p>{t("about.p1")}</p>
            <p>{t("about.p2")}</p>
          </div>
          <dl className="mt-8 space-y-6">
            {([["codeLabel", codeTools], ["designLabel", designTools]] as const).map(([label, tools]) => (
              <div key={label}>
                <dt className="text-lg font-bold">{t(`about.${label}`)}</dt>
                <dd>
                  <ul data-rise className={`mt-3 grid max-w-[34rem] grid-cols-4 gap-2.5 sm:gap-3 ${tools.length === 5 ? "!grid-cols-5" : ""}`}>
                    {tools.map(([name, file]) => (
                      <li key={name} className="tool text-center">
                        <span className="grid aspect-square place-items-center rounded-2xl border-[1.5px] border-ink bg-white">
                          <img src={logo(file)} alt="" width={64} height={64} loading="lazy" className="h-[52%] w-[52%] object-contain" />
                        </span>
                        <span className="mt-1.5 block text-[.8125rem] font-semibold leading-tight sm:text-[.95rem]">{name}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 flex gap-6 text-lg">
            <a className="link" href={links.linkedin} target="_blank" rel="noopener noreferrer">{t("about.linkedin")}</a>
            <a className="link" href={links.github} target="_blank" rel="noopener noreferrer">{t("about.github")}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
