import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache, Suspense } from "react";
import { HostPlay } from "@/components/HostPlay";
import {
  FinalScores,
  PlayView,
  StageLoading,
  TvWaiting,
} from "@/components/PlayView";
import { FocusOnMount } from "@/components/RouteFocus";
import { ScoreList } from "@/components/ScoreList";
import { TeamSetup } from "@/components/TeamSetup";
import { DomainError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import { makeT, type Locale, type MessageKey, type T } from "@/lib/i18n";
import * as auth from "@/server/auth";
import * as games from "@/server/games";
import { getLocale, getT } from "@/server/locale";
import * as play from "@/server/play";
import { SET_CREDIT, setLocaleOf } from "@/lib/question-sets";

// lag: Team setup; tv: the room's Board only; vert: the Host view with the answer key
// and the controls.
type View = "lag" | "tv" | "vert";

const isNotFound = (error: unknown) =>
  error instanceof DomainError && error.code === "NOT_FOUND";

// A move can commit between ownedGame's state read and play's own, most often under the
// TV's poll at the last "Vis sluttstilling" or a delete. Render the path again, so it
// shows the new state (Sluttstilling, not-found) instead of the error page.
async function orReread<T>(read: Promise<T>, path: string): Promise<T> {
  try {
    return await read;
  } catch (error) {
    if (
      error instanceof DomainError &&
      (error.code === "WRONG_STATE" || error.code === "NOT_FOUND")
    )
      redirect(path);
    throw error;
  }
}

// cache(): generateMetadata and the page share one owner-checked read per request.
const ownedGame = cache(async (gameId: string) => {
  const { hostId } = await auth.requireHost();
  return { hostId, ...(await games.getOwned(hostId, gameId)) };
});

// The TV and Host view titles tell the two windows apart when the Host drags or shares one.
const TITLE: Record<View, MessageKey> = {
  lag: "play.titleTeamSetup",
  tv: "play.titleTv",
  vert: "play.titleHost",
};

// A foreign Game gets the not-found title too, so its title never leaks (AD-5).
export async function playMetadata(
  params: Promise<{ id: string }>,
  view: View,
): Promise<Metadata> {
  const { id } = await params;
  const t = await getT();
  try {
    return { title: t(TITLE[view], { title: (await ownedGame(id)).title }) };
  } catch (error) {
    if (isNotFound(error)) return { title: t("play.notFoundTitle") };
    throw error;
  }
}

// FR-23, FR-27: the play pages' one switch. Team setup only on /lag in ready; in ready the
// TV waits and the Host view sends the Host to /lag; the view in playing, the final Scores
// in played, the Game page otherwise.
export async function playPage(params: Promise<{ id: string }>, view: View) {
  const { id } = await params;
  const locale = await getLocale();
  const t = makeT(locale);
  let game;
  try {
    game = await ownedGame(id);
  } catch (error) {
    // Missing, foreign and malformed IDs all land on one page (AD-5).
    if (isNotFound(error)) notFound();
    throw error;
  }
  const path = `/spill/${game.id}/${view}`;
  if (view === "lag") {
    if (game.state !== "ready") redirect(`/spill/${game.id}`);
    return (
      <>
        <LagBreadcrumb t={t} gameId={game.id} title={game.title} />
        <TeamSetup gameId={game.id} />
      </>
    );
  }
  if (game.state === "ready") {
    if (view === "vert") redirect(`/spill/${game.id}/lag`);
    return <TvWaiting t={t} gameId={game.id} title={game.title} />;
  }
  if (game.state === "played") {
    const final = await orReread(play.finalScores(game.hostId, game.id), path);
    return view === "vert" ? (
      <HostFinal t={t} locale={locale} gameId={game.id} {...final} />
    ) : (
      <FinalScores t={t} {...final} />
    );
  }
  if (game.state !== "playing") redirect(`/spill/${game.id}`);
  if (view === "vert")
    return (
      <HostPlay
        gameId={game.id}
        {...await orReread(play.answerKey(game.hostId, game.id), path)}
      />
    );
  return (
    <Suspense fallback={<StageLoading t={t} />}>
      <PlayStage
        t={t}
        hostId={game.hostId}
        gameId={game.id}
        questionSet={game.questionSet}
        path={path}
      />
    </Suspense>
  );
}

// The Game pages' breadcrumb, as on Review: the way back to the Game page.
function LagBreadcrumb({
  t,
  gameId,
  title,
}: {
  t: T;
  gameId: string;
  title: string;
}) {
  return (
    <nav aria-label={t("play.breadcrumb")} className="mb-2">
      <ol className="flex flex-wrap items-center gap-x-2 text-body-sm">
        <li>
          <Link
            href="/spill"
            className="inline-flex min-h-11 items-center text-primary underline"
          >
            {t("common.myGames")}
          </Link>
        </li>
        <li className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="text-ink-muted">
            ›
          </span>
          <Link
            href={`/spill/${gameId}`}
            className="inline-flex min-h-11 items-center break-words text-primary underline"
          >
            {title}
          </Link>
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="text-ink-muted">
            ›
          </span>
          <span aria-current="page">{t("play.teamSetup")}</span>
        </li>
      </ol>
    </nav>
  );
}

// The FR-33 source credit, for a Game made from a Question set only; it says "translated"
// only when the Game's Questions are the Norwegian translation.
async function PlayStage({
  t,
  hostId,
  gameId,
  questionSet,
  path,
}: {
  t: T;
  hostId: string;
  gameId: string;
  questionSet: string | null;
  path: string;
}) {
  const view = await orReread(play.load(hostId, gameId), path);
  const credit = questionSet
    ? t(SET_CREDIT[setLocaleOf(questionSet, view.question.text)])
    : undefined;
  return <PlayView t={t} gameId={gameId} credit={credit} {...view} />;
}

// FR-27: the Host view's final standing, highest Score first, on the light Host page.
function HostFinal({
  t,
  locale,
  gameId,
  teams,
  deleteAfter,
}: play.FinalScores & { t: T; locale: Locale; gameId: string }) {
  return (
    <>
      <h1 id="sluttstilling" className="text-display">
        {t("play.finalScores")}
      </h1>
      {/* The answer key and its controls unmounted with the last move. */}
      <FocusOnMount id="sluttstilling" />
      <ScoreList teams={teams} />
      <p className="mt-6">
        {t("play.deletedOn", { date: formatDate(deleteAfter, locale) })}
      </p>
      <Link
        href={`/spill/${gameId}`}
        className="mt-6 inline-flex min-h-11 items-center text-primary underline"
      >
        {t("play.backToGame")}
      </Link>
    </>
  );
}
