import type { Metadata } from "next";
import Link from "next/link";
import { createGame } from "@/app/spill/actions";
import { CreateFromSet } from "@/components/CreateFromSet";
import { makeT } from "@/lib/i18n";
import { QUESTION_SETS_BY_LOCALE, SET_CREDIT } from "@/lib/question-sets";
import * as auth from "@/server/auth";
import { getLocale, getT } from "@/server/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("games.setsHeading") };
}

// Story 8.9: every ready-made Question set with its Questions, so the Host can read them
// before choosing. Only the Questions: the Groups and Counts are the Board.
export default async function QuestionSetsPage() {
  await auth.requireHost();
  const locale = await getLocale();
  const t = makeT(locale);
  return (
    <>
      <nav aria-label={t("games.breadcrumb")} className="mb-2">
        <ol className="flex flex-wrap items-center gap-x-2 text-body-sm">
          <li>
            <Link
              href="/spill"
              className="inline-flex min-h-11 items-center text-primary underline"
            >
              {t("common.myGames")}
            </Link>
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="text-ink-muted">
              ›
            </span>
            <span aria-current="page">{t("games.setsHeading")}</span>
          </li>
        </ol>
      </nav>
      <h1 className="text-display">{t("games.setsHeading")}</h1>
      <p className="mt-2 max-w-prose">{t("games.setsIntro")}</p>
      <p className="mt-2 text-body-sm text-ink-muted">
        {t(SET_CREDIT[locale])}
      </p>
      {QUESTION_SETS_BY_LOCALE[locale].map((set) => (
        <section
          key={set.id}
          aria-labelledby={`sett-${set.id}`}
          className="mt-10 border-t border-line pt-6"
        >
          <h2 id={`sett-${set.id}`} className="text-heading">
            {set.name}
          </h2>
          <ol className="mt-4 flex max-w-prose list-decimal flex-col gap-2 pl-6">
            {set.questions.map((q) => (
              <li key={q.sourceId}>{q.text}</li>
            ))}
          </ol>
          {/* After the Questions, so the Host reads, then acts, and every set's button sits alike. */}
          <div className="mt-4">
            <CreateFromSet action={createGame} id={set.id} name={set.name} />
          </div>
        </section>
      ))}
    </>
  );
}
