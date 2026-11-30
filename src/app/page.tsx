import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { FlowDemo } from "@/components/landing/FlowDemo";
import { BoardStill, ReviewStill } from "@/components/landing/Stills";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Notice } from "@/components/Notice";
import { DEMO_HOST } from "@/lib/demo";
import * as auth from "@/server/auth";
import { env } from "@/server/env";
import { getT } from "@/server/locale";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-md px-4 text-title active:translate-y-px";
const primary = `${button} bg-primary text-on-primary hover:bg-primary-hover`;
const secondary = `${button} border border-line-strong bg-surface text-primary hover:bg-surface-sunken`;
const wrap = "mx-auto w-full max-w-320 px-4 sm:px-8";
const h2 =
  "text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.15] font-bold text-balance";

export async function generateMetadata(): Promise<Metadata> {
  return { description: (await getT())("landing.description") };
}

// Rendered per request, so DEMO_MODE and the session cookie are read at run time.
export default async function Home() {
  await connection();
  // shortcut: cookie presence, not a valid session, so / renders with the DB down (as on the 404 page); a stale cookie shows "Gå til mine spill" until the next login, and /spill sends it on to log in. Upgrade when / must be right for expired sessions.
  const signedIn = await auth.hasSessionCookie();
  const t = await getT();
  const mainAction = signedIn ? (
    <Link href="/spill" className={primary}>
      {t("landing.toMyGames")}
    </Link>
  ) : (
    <Link href="/registrer" className={primary}>
      {t("auth.register")}
    </Link>
  );

  return (
    <div className="overflow-x-clip">
      {/* Without scripting the stages never measure themselves, so show them as drawn. */}
      <noscript>
        <style>
          {".fd-stage:not([data-js]) .ss-stage{visibility:visible}"}
        </style>
      </noscript>
      <header
        className={`${wrap} flex min-h-18 items-center justify-between gap-4`}
      >
        <span className="font-display text-heading">Toppsvar</span>
        <div className="flex items-center gap-2">
          <LanguageSwitch />
          {signedIn ? (
            <Link href="/spill" className={secondary}>
              {t("landing.toMyGames")}
            </Link>
          ) : (
            <Link href="/logg-inn" className={secondary}>
              {t("auth.logIn")}
            </Link>
          )}
        </div>
      </header>

      <main>
        <section
          className={`${wrap} grid items-end gap-x-12 gap-y-10 pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-12`}
        >
          <div className="max-w-140 lg:self-center lg:pb-16">
            <h1 className="text-[clamp(2.5rem,5.2vw,4.25rem)] leading-[1.04] font-bold tracking-[-0.02em] text-balance [overflow-wrap:break-word]">
              {t("landing.headline")}
            </h1>
            <p className="mt-6 text-[clamp(1.125rem,1.6vw,1.375rem)] leading-normal text-pretty">
              {t("landing.comparison")} {t("landing.lead")}
            </p>
            {env.DEMO_MODE && !signedIn && (
              <Notice tone="info" live={false} className="mt-6">
                <strong>{t("common.demoLabel")}</strong> {t("auth.demoLogInAs")}{" "}
                <code className="font-mono whitespace-nowrap">
                  {DEMO_HOST.email}
                </code>{" "}
                {t("auth.demoWithPassword")}{" "}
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
          <div className={`${wrap} py-16 lg:py-20`}>
            {/* The answer form's own notice, in the shape the form draws it. */}
            <div className="rounded-md bg-primary-soft p-6 sm:p-10">
              <h2 className="max-w-[30ch] text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.12] font-semibold text-balance">
                {t("landing.anonymity")}
              </h2>
            </div>
            <p className="mt-6 max-w-[60ch] text-pretty text-ink-muted lg:text-title lg:font-normal">
              {t("landing.anonymityMore")}
            </p>
          </div>
        </section>

        <section
          className={`${wrap} grid items-center gap-x-12 gap-y-10 py-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:py-28`}
        >
          <div className="max-w-140">
            <h2 className={h2}>{t("landing.reviewHeading")}</h2>
            <p className="mt-6 text-pretty lg:text-title lg:font-normal">
              {t("landing.reviewText")}
            </p>
          </div>
          <div className="lg:order-first">
            <ReviewStill />
          </div>
        </section>

        <section className="bg-stage text-stage-ink">
          <div className={`${wrap} py-20 lg:py-28`}>
            <div className="max-w-160">
              <h2 className={h2}>{t("landing.tvHeading")}</h2>
              <p className="mt-6 text-pretty text-stage-muted lg:text-title lg:font-normal">
                {t("landing.tvText")}
              </p>
            </div>
            <div className="mt-12 overflow-hidden rounded-lg border border-stage-line">
              <BoardStill />
            </div>
          </div>
        </section>

        <section className="bg-primary-soft">
          <div className={`${wrap} py-24 lg:py-32`}>
            <h2 className="text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1.08] font-bold tracking-[-0.01em] text-balance">
              {t("landing.accountHeading")}
            </h2>
            <p className="mt-6 max-w-[48ch] text-[clamp(1.125rem,1.6vw,1.375rem)] leading-normal text-pretty">
              {t("landing.accountText")}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">{mainAction}</div>
          </div>
        </section>
      </main>

      {/* Stageshow's MIT notice ships with the copied kit (src/components/stageshow/LICENSE and each file header). */}
      <footer className="border-t border-line">
        <div className={`${wrap} py-8 text-body-sm text-ink-muted`}>
          <p>
            {t("landing.madeIn")}{" "}
            <a
              href="https://github.com/IBE160-2026/G101-alfnes-sarjomaa"
              className="inline-flex min-h-11 items-center text-primary underline"
            >
              {t("landing.sourceCode")}
            </a>
          </p>
          <p>{t("landing.notAffiliated")}</p>
        </div>
      </footer>
    </div>
  );
}
