"use client";

import { Button } from "@/components/Button";
import { useT } from "@/components/LocaleProvider";
import { Notice } from "@/components/Notice";
import { OpenTvLink } from "@/components/OpenTvLink";
import { SlotValue } from "@/components/TvBoard";
import { SHORTCUTS, usePlay } from "@/components/usePlay";
import { pointsSuffix } from "@/lib/play";
import type { AnswerKey } from "@/server/play";

// FR-24 to FR-27: the Host view on a light Host page. The answer key with every slot's
// label and Count, the play moves (usePlay) and the Teams; the TV page follows over the
// channel and the poll.
export function HostPlay({
  gameId,
  question,
  total,
  teams,
  board,
  percent,
  lastReveal,
}: AnswerKey & { gameId: string }) {
  const t = useT();
  const {
    listRef,
    undoRef,
    helpRef,
    pending,
    clicked,
    said,
    failure,
    unscored,
    canUndo,
    allRevealed,
    reveal,
    undo,
    nextTeam,
    next,
    bom,
    toggleUnscored,
  } = usePlay({
    gameId,
    questionPosition: question.position,
    total,
    board,
    lastReveal,
  });

  return (
    <div
      data-wide=""
      className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div className="min-w-0">
        <h1 className="text-display break-words text-balance">
          {question.text}
        </h1>
        <p className="mt-2 text-ink-muted">
          {t("play.questionOf", { n: question.position, total })}
        </p>
        <h2 id="fasit" className="sr-only">
          {t("play.answerKey")}
        </h2>
        <ol
          ref={listRef}
          aria-labelledby="fasit"
          className="mt-6 border-t border-line"
        >
          {board.map((slot) => (
            <li
              key={slot.id}
              // A revealed row takes focus after its Reveal, if its button had it.
              data-slot={slot.revealed ? slot.id : undefined}
              tabIndex={slot.revealed ? -1 : undefined}
              // 5rem below sm still holds "Avslør" and "Uten poeng", so a 360 px phone keeps room for the label.
              className="grid min-h-15 grid-cols-[2rem_minmax(0,1fr)_auto_5rem] sm:grid-cols-[2rem_minmax(0,1fr)_auto_7.5rem] items-center gap-x-4 border-b border-line py-2 focus-visible:rounded-sm"
            >
              <span className="text-title tabular-nums text-ink-muted">
                {slot.position}
              </span>
              <span className="text-title break-words">{slot.label}</span>
              <span className="text-title tabular-nums">
                <SlotValue value={slot.count} percent={percent} />
              </span>
              {slot.revealed ? (
                <span
                  className={
                    slot.scored
                      ? "justify-self-end text-label text-success"
                      : "justify-self-end text-label text-ink-muted"
                  }
                >
                  {slot.scored ? t("play.revealed") : t("play.noPoints")}
                </span>
              ) : (
                <Button
                  variant="secondary"
                  data-slot={slot.id}
                  aria-label={t("play.revealSlot", { n: slot.position })}
                  pending={pending && slot.id === clicked}
                  className="justify-self-end"
                  onClick={() => reveal(slot.id)}
                >
                  {t("play.reveal")}
                </Button>
              )}
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={bom}>
            {`${t("play.miss")} [M]`}
          </Button>
          {canUndo && (
            <Button ref={undoRef} variant="secondary" onClick={undo}>
              {`${t("play.undo")} [Z]`}
            </Button>
          )}
          <Button variant="secondary" onClick={nextTeam}>
            {`${t("play.nextTeam")} [T]`}
          </Button>
          <Button
            variant="secondary"
            aria-pressed={unscored}
            className="aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:font-bold"
            onClick={toggleUnscored}
          >
            {`${t(unscored ? "play.revealingUnscored" : "play.revealRestUnscored")} [U]`}
          </Button>
          {/* Primary once every slot is out: the one next step left (UX-DR16). */}
          <Button
            variant={allRevealed ? "primary" : "secondary"}
            onClick={next}
          >
            {`${t(question.position === total ? "play.showFinal" : "play.nextQuestion")} [N]`}
          </Button>
          <Button
            variant="secondary"
            aria-label={t("play.shortcuts")}
            className="min-w-11"
            onClick={() => helpRef.current?.showModal()}
          >
            ?
          </Button>
        </div>
        {failure && (
          <Notice tone="danger" className="mt-4">
            {failure}
          </Notice>
        )}
        <p role="status" className="mt-2 min-h-6 text-ink-muted">
          {said}
        </p>
      </div>
      <section aria-labelledby="lagene">
        <h2 id="lagene" className="text-heading">
          {t("play.teams")}
        </h2>
        <ol className="mt-4 flex flex-col gap-2">
          {teams.map((team) => (
            <li
              key={team.id}
              aria-current={team.current || undefined}
              className={`rounded-md border px-4 py-3 ${
                team.current
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-line bg-surface"
              }`}
            >
              {team.current && (
                <p className="text-label text-primary">
                  {t("play.answeringNow")}
                </p>
              )}
              <div className="flex items-baseline justify-between gap-4">
                <p className="min-w-0 text-title break-words">{team.name}</p>
                <p className="font-display text-display tabular-nums">
                  {team.score}
                  <span className="sr-only">{pointsSuffix(t, team.score)}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 border-t border-line pt-6">
          <OpenTvLink
            gameId={gameId}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-line-strong bg-surface px-4 text-primary hover:bg-surface-sunken"
          />
          <p className="mt-2 text-body-sm text-ink-muted">
            {t("play.fullscreenHint")}
          </p>
          <p className="mt-1 text-body-sm text-ink-muted">
            {t("play.mirrorHint")}
          </p>
        </div>
      </section>
      <dialog
        ref={helpRef}
        aria-labelledby="hurtigtaster"
        className="m-auto w-[calc(100%-2rem)] max-w-120 rounded-lg bg-surface p-6 text-ink shadow-xl backdrop:bg-ink/55"
      >
        <h2 id="hurtigtaster" className="text-heading">
          {t("play.shortcuts")}
        </h2>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {SHORTCUTS.map(([key, action]) => (
            <div key={key} className="contents">
              <dt>
                <kbd className="font-sans font-bold">{key}</kbd>
              </dt>
              <dd>{t(action)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={() => helpRef.current?.close()}>
            {t("play.close")}
          </Button>
        </div>
      </dialog>
    </div>
  );
}
