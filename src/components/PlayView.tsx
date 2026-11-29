import type { CSSProperties } from "react";
import { FullscreenKey } from "@/components/FullscreenKey";
import { TvBoard, TvRefresh } from "@/components/TvBoard";
import type { T } from "@/lib/i18n";
import { pointsSuffix, points } from "@/lib/play";
import type { PlayView as Data, FinalScores as Final } from "@/server/play";

// 56 px up to this many characters, 48 px above (EXPERIENCE.md, play view rules).
const SHORT_QUESTION = 80;

const STAGE =
  "fixed inset-0 overflow-hidden bg-stage font-display text-stage-ink [&_:focus-visible]:outline-focus-inverse";

// FR-24, UX-DR21: the TV page from saved state, on a fixed 1920×1080 canvas that
// globals.css scales to the window. Fixed over the Host page, whose chrome globals.css
// hides while a [data-stage] element is on the page. No controls; only F.
// t comes from the page, since these server components run in the same request as it.
export function PlayView({
  t,
  gameId,
  question,
  total,
  teams,
  board,
  percent,
  credit,
}: Data & { t: T; gameId: string; credit?: string }) {
  return (
    <div data-stage="" className={STAGE}>
      {/* pb-[3px]: the budget's remainder, 1080 − 48 − 221 − 24 − 696 − 24 − 64 = 3, so the list row is 696 px. */}
      <div className="stage-canvas grid grid-cols-[1312px_448px] grid-rows-[minmax(221px,auto)_minmax(0,1fr)_64px] gap-x-8 gap-y-6 px-16 pt-12 pb-[3px]">
        <h1
          className={`self-start break-words text-balance ${
            question.text.length > SHORT_QUESTION
              ? "text-tv-question-long"
              : "text-tv-question"
          }`}
        >
          {question.text}
        </h1>
        <div className="col-start-2 row-span-2 row-start-1 min-h-0">
          <p className="text-tv-team text-stage-muted">
            {t("play.questionOf", { n: question.position, total })}
          </p>
          {/* FR-33: attribution, not game content, so the 24 px host style (EXPERIENCE.md). */}
          {credit && (
            <p className="mt-2 font-sans text-tv-control text-stage-muted">
              {credit}
            </p>
          )}
          {/* The Score sits beside the name (beside "Svarer nå" on the active card), so four
              14-character names of wide letters still fit the 941 px column (A8). */}
          <ol aria-label={t("play.teams")} className="mt-6 flex flex-col gap-3">
            {teams.map((team) => (
              <li
                key={team.id}
                aria-current={team.current || undefined}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-md px-6 py-4 ${
                  team.current
                    ? "bg-stage-accent text-stage-on-accent"
                    : "bg-stage-raised"
                }`}
              >
                {team.current && (
                  <p className="text-tv-team">{t("play.answeringNow")}</p>
                )}
                <p
                  className={`text-tv-team break-words hyphens-auto ${
                    team.current ? "col-span-2" : ""
                  }`}
                >
                  {team.name}
                </p>
                <p
                  className={`text-tv-score tabular-nums ${
                    team.current ? "col-start-2 row-start-1" : ""
                  }`}
                >
                  {/* Counts up visually by CSS; the real value is the sr-only text. */}
                  <span
                    aria-hidden="true"
                    className="score-count"
                    style={{ "--score": team.score } as CSSProperties}
                  />
                  <span className="sr-only">{points(t, team.score)}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
        <TvBoard
          gameId={gameId}
          board={board}
          percent={percent}
          version={JSON.stringify([question.position, teams, board])}
        />
      </div>
    </div>
  );
}

// FR-27, UX-DR21: "Sluttstilling" on the same canvas. The top Score takes the active
// card look with "Vinner", or "Uavgjort" on every Team that shares it. Nothing to operate
// but F; the deletion date is on the Host view.
export function FinalScores({ t, teams }: Pick<Final, "teams"> & { t: T }) {
  const top = teams[0].score;
  const tied = teams.filter((t) => t.score === top).length > 1;
  return (
    <div data-stage="" className={STAGE}>
      <div className="stage-canvas flex flex-col items-center justify-center">
        <div className="w-280">
          <h1 id="sluttstilling" className="text-tv-question">
            {t("play.finalScores")}
          </h1>
          <ol
            aria-label={t("play.finalScores")}
            className="mt-12 flex flex-col gap-4"
          >
            {teams.map((team) => {
              const best = team.score === top;
              return (
                <li
                  key={team.id}
                  className={`flex items-center justify-between gap-8 rounded-md px-8 py-6 ${
                    best
                      ? "bg-stage-accent text-stage-on-accent"
                      : "bg-stage-raised"
                  }`}
                >
                  <div className="min-w-0">
                    {best && (
                      <p className="text-tv-team">
                        {tied ? t("play.tied") : t("play.winner")}
                      </p>
                    )}
                    <p className="text-tv-team break-words">{team.name}</p>
                  </div>
                  <p className="text-tv-score-final tabular-nums">
                    {team.score}
                    <span className="sr-only">
                      {pointsSuffix(t, team.score)}
                    </span>
                  </p>
                </li>
              );
            })}
          </ol>
          <FullscreenKey />
        </div>
      </div>
    </div>
  );
}

// FR-23: the TV page while the Host sets up Teams on /lag. Nothing to operate but F; it
// moves into play on a channel "changed" or the next poll.
export function TvWaiting({
  t,
  gameId,
  title,
}: {
  t: T;
  gameId: string;
  title: string;
}) {
  return (
    <div data-stage="" className={STAGE}>
      <div className="stage-canvas flex flex-col items-center justify-center gap-8 px-16 text-center">
        <h1 className="text-tv-question break-words text-balance">{title}</h1>
        <p className="text-tv-team text-stage-muted">{t("play.startsSoon")}</p>
      </div>
      <TvRefresh gameId={gameId} />
      <FullscreenKey />
    </div>
  );
}

// Shown while play.load runs; appear keeps it invisible for 300 ms, so fast loads never flash.
export function StageLoading({ t }: { t: T }) {
  return (
    <div data-stage="" className={`${STAGE} grid place-items-center`}>
      <p role="status" className="animate-appear text-tv-team text-stage-ink">
        {t("play.loadingGame")}
      </p>
    </div>
  );
}
