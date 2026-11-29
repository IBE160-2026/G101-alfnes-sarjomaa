"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { startPlay } from "@/app/spill/[id]/actions";
import { Button } from "@/components/Button";
import { useLocale, useT } from "@/components/LocaleProvider";
import { Notice } from "@/components/Notice";
import { TextField } from "@/components/TextField";
import { callAction } from "@/components/useFormAction";
import { postToTv } from "@/components/usePlay";
import { localize, type MessageKey } from "@/lib/i18n";
import { TEAMS_MAX, TEAMS_MIN } from "@/lib/limits";
import { teamNameSchema, type Scoring } from "@/lib/play";

// key: stable across removals, so a field keeps its input and focus when a row above goes.
type Row = { key: number; name: string; error?: string };
type Failure = { started: true } | { message: string };

// Story 8.11: how a revealed slot scores.
const SCORING: [Scoring, MessageKey][] = [
  ["count", "play.scoringCount"],
  ["percent", "play.scoringPercent"],
];

// FR-23, UX-DR22: two to four named Teams, then play starts on the server and the Host
// goes to the Game page, which opens the Host view and the TV page.
export function TeamSetup({ gameId }: { gameId: string }) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const nextKey = useRef(TEAMS_MIN);
  // The field (by key) or the add button to focus once the render it waits for is done.
  const focusAfter = useRef<number | "add" | null>(null);
  const [rows, setRows] = useState<Row[]>([
    { key: 0, name: t("play.teamDefault", { n: 1 }) },
    { key: 1, name: t("play.teamDefault", { n: 2 }) },
  ]);
  const [scoring, setScoring] = useState<Scoring>("count");
  const [failure, setFailure] = useState<Failure>();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const target = focusAfter.current;
    if (target === null) return;
    focusAfter.current = null;
    if (target === "add") addRef.current?.focus();
    else
      formRef.current
        ?.querySelector<HTMLInputElement>(`[data-key="${target}"]`)
        ?.focus();
  }, [rows]);

  useEffect(() => {
    if (failure) noticeRef.current?.focus();
  }, [failure]);

  function add() {
    const key = nextKey.current++;
    focusAfter.current = key;
    // From the key, not the row count, so a default name never repeats after a removal.
    setRows((rs) => [
      ...rs,
      { key, name: t("play.teamDefault", { n: key + 1 }) },
    ]);
  }

  function remove(key: number) {
    focusAfter.current = "add";
    setRows((rs) => rs.filter((r) => r.key !== key));
  }

  function edit(key: number, name: string) {
    setRows((rs) =>
      rs.map((r) => (r.key === key ? { key, name, error: undefined } : r)),
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const checked = rows.map((r) => {
      const result = teamNameSchema.safeParse(r.name);
      return {
        ...r,
        error: result.error && localize(locale, result.error.issues[0].message),
      };
    });
    const firstInvalid = checked.find((r) => r.error);
    setRows(checked);
    if (firstInvalid) {
      focusAfter.current = firstInvalid.key;
      return;
    }
    setFailure(undefined);
    startTransition(async () => {
      const result = await callAction(() =>
        startPlay({ gameId, teams: rows.map((r) => r.name), scoring }),
      );
      if (result?.ok) {
        // A waiting TV page in this browser follows into play; RouteFocus moves focus.
        postToTv(gameId, "changed");
        return router.replace(`/spill/${gameId}`);
      }
      if (result?.code === "NOT_FOUND") return router.refresh();
      // A rejected call may still have started play: the refreshed /lag then redirects to
      // the Game page.
      if (!result) router.refresh();
      setFailure(
        result?.code === "WRONG_STATE"
          ? { started: true }
          : // No field is marked for a server INVALID_INPUT, so its reason shows here.
            {
              message: result
                ? (result.fieldErrors?.teams ??
                  result.fieldErrors?.scoring ??
                  result.message)
                : t("common.network"),
            },
      );
    });
  }

  return (
    <>
      <h1 className="text-display">{t("play.whoPlays")}</h1>
      <form ref={formRef} noValidate onSubmit={submit} className="mt-6">
        <ol className="flex max-w-md flex-col gap-4">
          {rows.map((row, i) => (
            <li key={row.key} className="flex items-start gap-3">
              <TextField
                name={`lag-${i + 1}`}
                data-key={row.key}
                label={t("play.teamName", { n: i + 1 })}
                value={row.name}
                error={row.error}
                autoComplete="off"
                onChange={(e) => edit(row.key, e.target.value)}
                className="min-w-0 flex-1"
              />
              {rows.length > TEAMS_MIN && (
                // Aligned with the input: the label above it is 20 px (text-label).
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-6 min-h-12"
                  onClick={() => remove(row.key)}
                >
                  {t("play.removeTeam")}
                  <span className="sr-only">
                    {t("play.removeTeamSr", { n: i + 1 })}
                  </span>
                </Button>
              )}
            </li>
          ))}
        </ol>
        {rows.length < TEAMS_MAX && (
          <Button
            ref={addRef}
            type="button"
            variant="secondary"
            className="mt-4"
            onClick={add}
          >
            {t("play.addTeam")}
          </Button>
        )}
        <fieldset className="mt-8 max-w-md">
          <legend className="text-label">{t("play.points")}</legend>
          <div className="mt-1 flex flex-col">
            {SCORING.map(([value, labelKey]) => (
              <label
                key={value}
                className="flex min-h-11 cursor-pointer items-center gap-3"
              >
                <input
                  type="radio"
                  name="scoring"
                  value={value}
                  checked={scoring === value}
                  onChange={() => setScoring(value)}
                  aria-describedby={
                    value === "percent" ? "poeng-hjelp" : undefined
                  }
                  className="size-5 shrink-0 cursor-pointer accent-primary"
                />
                {t(labelKey)}
              </label>
            ))}
            {/* Under the percent choice, which it is about; indented to its label. */}
            <p id="poeng-hjelp" className="pl-8 text-body-sm text-ink-muted">
              {t("play.percentHelp")}
            </p>
          </div>
        </fieldset>
        {failure && (
          <Notice
            tone="danger"
            ref={noticeRef}
            tabIndex={-1}
            className="mt-6 max-w-md"
          >
            {"started" in failure ? (
              <>
                {t("play.alreadyStarted")}{" "}
                <Link href={`/spill/${gameId}`} className="underline">
                  {t("play.goToGame")}
                </Link>
              </>
            ) : (
              failure.message
            )}
          </Notice>
        )}
        <div className="mt-8">
          <Button
            type="submit"
            variant="primary"
            pending={pending}
            pendingLabel={t("play.starting")}
          >
            {t("play.startGame")}
          </Button>
        </div>
      </form>
    </>
  );
}
