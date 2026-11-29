import Link from "next/link";
import { connection } from "next/server";
import { FlowDemo } from "@/components/landing/FlowDemo";
import { BoardStill, ReviewStill } from "@/components/landing/Stills";
import { Notice } from "@/components/Notice";
import { DEMO_HOST } from "@/lib/demo";
import * as auth from "@/server/auth";
import { env } from "@/server/env";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-md px-4 text-title active:translate-y-px";
const primary = `${button} bg-primary text-on-primary hover:bg-primary-hover`;
const secondary = `${button} border border-line-strong bg-surface text-primary hover:bg-surface-sunken`;
const wrap = "mx-auto w-full max-w-320 px-4 sm:px-8";
const h2 =
  "text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.15] font-bold text-balance";

// Rendered per request, so DEMO_MODE and the session cookie are read at run time.
export default async function Home() {
  await connection();
  // Cookie presence only, as on the 404 page: no DB read, so / renders with the DB
  // down. A stale cookie still reaches /spill, which sends it on to log in.
  const signedIn = await auth.hasSessionCookie();
  const mainAction = signedIn ? (
    <Link href="/spill" className={primary}>
      Gå til mine spill
    </Link>
  ) : (
    <Link href="/registrer" className={primary}>
      Opprett konto
    </Link>
  );

  return (
    <div className="overflow-x-clip">
      <header
        className={`${wrap} flex min-h-18 items-center justify-between gap-4`}
      >
        <span className="font-display text-heading">Toppsvar</span>
        {signedIn ? (
          <Link href="/spill" className={secondary}>
            Gå til mine spill
          </Link>
        ) : (
          <Link href="/logg-inn" className={secondary}>
            Logg inn
          </Link>
        )}
      </header>

      <main>
        <section
          className={`${wrap} grid items-end gap-x-12 gap-y-10 pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-12`}
        >
          <div className="max-w-140 lg:self-center lg:pb-16">
            <h1 className="text-[clamp(2.5rem,5.2vw,4.25rem)] leading-[1.04] font-bold tracking-[-0.02em] text-balance [overflow-wrap:break-word]">
              Festspillet med spørsmål om gjengen
            </h1>
            <p className="mt-6 text-[clamp(1.125rem,1.6vw,1.375rem)] leading-normal text-pretty">
              Opptil 50 svarer anonymt på mobilen, og dere spiller topplista på
              TV-en.
            </p>
            {env.DEMO_MODE && (
              <Notice tone="info" live={false} className="mt-6">
                <strong>Demomodus:</strong> logg inn som{" "}
                <code className="font-mono whitespace-nowrap">
                  {DEMO_HOST.email}
                </code>{" "}
                med passordet{" "}
                <code className="font-mono whitespace-nowrap">
                  {DEMO_HOST.password}
                </code>
                .
              </Notice>
            )}
            <div className="mt-8 flex flex-wrap gap-3">{mainAction}</div>
          </div>
          <FlowDemo />
        </section>

        <section className="border-y border-line bg-surface">
          <div className={`${wrap} py-20 lg:py-28`}>
            <h2 className={h2}>Svarene er anonyme, også for verten</h2>
            <p className="mt-8 max-w-[24ch] font-display text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.12] font-semibold text-balance text-primary">
              «Ingen kan se hvem som skrev hvilket svar, heller ikke verten.»
            </p>
            <p className="mt-8 max-w-[60ch] text-pretty text-ink-muted lg:text-title lg:font-normal">
              Det står øverst i svarskjemaet. Verten leser likevel svarene slik
              de er skrevet, og de kan bli sendt til en ekstern KI-tjeneste for
              gruppering.
            </p>
          </div>
        </section>

        <section
          className={`${wrap} grid items-center gap-x-12 gap-y-10 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-28`}
        >
          <div className="max-w-140">
            <h2 className={h2}>KI-en samler like svar, du har siste ord</h2>
            <p className="mt-6 text-pretty lg:text-title lg:font-normal">
              En språkmodell slår sammen «Ullsokker» og «ullsokkar» og rangerer
              gruppene etter hvor mange som svarte. Før brettet låses, slår du
              sammen, flytter, gir nytt navn eller forkaster.
            </p>
          </div>
          <ReviewStill />
        </section>

        <section className="bg-stage text-stage-ink">
          <div className={`${wrap} py-20 lg:py-28`}>
            <div className="max-w-160">
              <h2 className={h2}>Topplista spilles på TV-en</h2>
              <p className="mt-6 text-pretty text-stage-muted lg:text-title lg:font-normal">
                TV-en viser bare brettet og poengene. Du styrer fra PC-en med
                fasit og avslører plass for plass.
              </p>
            </div>
            <div className="mt-12 overflow-hidden rounded-lg border border-stage-line">
              <BoardStill />
            </div>
          </div>
        </section>

        <section className={`${wrap} py-20 lg:py-28`}>
          <h2 className={h2}>Bare verten trenger konto</h2>
          <p className="mt-6 max-w-[60ch] text-pretty lg:text-title lg:font-normal">
            Deltakerne åpner lenken og svarer i nettleseren, uten app og uten
            innlogging.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">{mainAction}</div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div
          className={`${wrap} flex flex-col gap-2 py-8 text-body-sm text-ink-muted`}
        >
          <p>
            Toppsvar er laget i emnet IBE160 ved Høgskolen i Molde, høsten 2026.{" "}
            <a
              href="https://github.com/IBE160-2026/G101-alfnes-sarjomaa"
              className="inline-flex min-h-11 items-center text-primary underline"
            >
              Kildekoden på GitHub
            </a>
          </p>
          <p>Animasjonene er laget med Stageshow (MIT-lisens).</p>
        </div>
      </footer>
    </div>
  );
}
