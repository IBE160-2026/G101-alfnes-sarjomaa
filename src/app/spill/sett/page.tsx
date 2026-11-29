import type { Metadata } from "next";
import Link from "next/link";
import { createGame } from "@/app/spill/actions";
import { CreateFromSet } from "@/components/CreateFromSet";
import { QUESTION_SET_CREDIT, QUESTION_SETS } from "@/lib/question-sets";
import * as auth from "@/server/auth";

export const metadata: Metadata = { title: "Ferdige sett" };

// Story 8.9: every ready-made Question set with its Questions, so the Host can read them
// before choosing. Only the Questions: the Groups and Counts are the Board.
export default async function QuestionSetsPage() {
  await auth.requireHost();
  return (
    <>
      <nav aria-label="Brødsmulesti" className="mb-2">
        <ol className="flex flex-wrap items-center gap-x-2 text-body-sm">
          <li>
            <Link
              href="/spill"
              className="inline-flex min-h-11 items-center text-primary underline"
            >
              Mine spill
            </Link>
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="text-ink-muted">
              ›
            </span>
            <span aria-current="page">Ferdige sett</span>
          </li>
        </ol>
      </nav>
      <h1 className="text-display">Ferdige sett</h1>
      <p className="mt-2 max-w-prose">
        Et spill fra et ferdig sett er klart med en gang, uten innsamling.
        Svarene vises først når dere spiller.
      </p>
      <p className="mt-2 text-body-sm text-ink-muted">{QUESTION_SET_CREDIT}</p>
      {QUESTION_SETS.map((set) => (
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
