"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { useT } from "@/components/LocaleProvider";
import { Notice } from "@/components/Notice";
import { fieldClass, TextField } from "@/components/TextField";
import { useFormAction } from "@/components/useFormAction";
import type { Failure } from "@/lib/errors";
import { GAME_TITLE_COUNTER_FROM, GAME_TITLE_MAX } from "@/lib/limits";

export function CreateGameForm({
  action,
  questionSets,
}: {
  action: (prev: unknown, formData: FormData) => Promise<Failure>;
  // FR-33: only id and name, so the sets' JSON stays on the server.
  questionSets: { id: string; name: string }[];
}) {
  const t = useT();
  // Controlled, so the typed title survives a failed submit. The set needs the effect below.
  const [title, setTitle] = useState("");
  const [questionSet, setQuestionSet] = useState("");
  const setId = useId();
  const setRef = useRef<HTMLSelectElement>(null);
  const {
    state,
    submit,
    pending,
    formRef,
    noticeRef,
    fieldErrors,
    showNotice,
  } = useFormAction(action, ["title", "questionSet"]);

  // React 19 resets the form after the action and restores the title, but not the
  // unchanged select, so put the chosen set back or a retry makes a draft.
  useEffect(() => {
    if (setRef.current) setRef.current.value = questionSet;
  }, [state, questionSet]);

  // Trimmed, as the server counts it.
  const length = title.trim().length;
  const count = t("games.titleCount", { length, max: GAME_TITLE_MAX });
  return (
    <>
      {showNotice && (
        <Notice tone="danger" ref={noticeRef} tabIndex={-1} className="mt-6">
          {state?.message}
        </Notice>
      )}
      <form
        ref={formRef}
        action={submit}
        noValidate
        className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start"
      >
        <TextField
          name="title"
          label={t("games.gameName")}
          autoComplete="off"
          aria-required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={fieldErrors.title}
          counter={
            length >= GAME_TITLE_COUNTER_FROM && (
              <span aria-hidden="true">{count}</span>
            )
          }
          className="sm:flex-1"
        />
        {/* The house TextField look; empty value is the FR-2 path, a set the FR-33 one. */}
        <div className="sm:w-56">
          <label htmlFor={setId} className="block text-label">
            {t("games.questions")}
          </label>
          <select
            ref={setRef}
            id={setId}
            name="questionSet"
            value={questionSet}
            onChange={(event) => {
              const id = event.target.value;
              const next = questionSets.find((s) => s.id === id)?.name;
              // Story 8.8: an empty title, or a set's untouched name (also after "Jeg
              // skriver egne"), takes the set's name; typed text is never replaced.
              if (
                next &&
                (!title.trim() || questionSets.some((s) => s.name === title))
              )
                setTitle(next);
              setQuestionSet(id);
            }}
            aria-invalid={fieldErrors.questionSet ? true : undefined}
            aria-describedby={
              fieldErrors.questionSet ? `${setId}-error` : undefined
            }
            className={fieldClass(fieldErrors.questionSet)}
          >
            <option value="">{t("games.ownQuestions")}</option>
            <optgroup label={t("games.setsHeading")}>
              {questionSets.map((set) => (
                <option key={set.id} value={set.id}>
                  {set.name}
                </option>
              ))}
            </optgroup>
          </select>
          {fieldErrors.questionSet && (
            <p id={`${setId}-error`} className="mt-1 text-body-sm text-danger">
              <span className="sr-only">{t("games.errorLabel")} </span>
              {fieldErrors.questionSet}
            </p>
          )}
          {/* Story 8.9: the sets' Questions, readable before choosing. */}
          <Link
            href="/spill/sett"
            className="inline-flex min-h-11 items-center text-body-sm text-primary underline"
          >
            {t("games.readSets")}
          </Link>
        </div>
        {/* sm:mt-6 lines the button up with the input under its label. */}
        <Button
          type="submit"
          variant="primary"
          pending={pending}
          pendingLabel={t("games.creating")}
          className="self-start sm:mt-6 sm:min-h-12"
        >
          {t("games.createButton")}
        </Button>
        <p aria-live="polite" className="sr-only">
          {length >= GAME_TITLE_MAX ? count : ""}
        </p>
      </form>
    </>
  );
}
