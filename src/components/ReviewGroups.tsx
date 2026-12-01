"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  addGroup,
  discardGroup,
  mergeGroups,
  moveAnswers,
  renameGroup,
  restoreGroup,
  setGroupCount,
} from "@/app/spill/[id]/actions";
import { Button } from "@/components/Button";
import { GroupCard } from "@/components/GroupCard";
import { GroupMenu } from "@/components/GroupMenu";
import { useT } from "@/components/LocaleProvider";
import { Notice } from "@/components/Notice";
import { focusHeading } from "@/components/RouteFocus";
import { TextField } from "@/components/TextField";
import { callAction } from "@/components/useFormAction";
import type { ActionResult } from "@/lib/errors";
import {
  answers as answerCount,
  groupCount,
  groups,
  people,
  place,
} from "@/lib/format";
import { BOARD_SIZE, LABEL_MAX } from "@/lib/limits";
import type { MergeResult, ReviewGroup } from "@/server/review";

type Failure = "locked" | "retry";
// What a finished operation announces, and the element (a CSS selector) that takes focus;
// a field error is only announced, since focus is already in the field.
type Done = { text?: string; focus?: string };
type Renaming = {
  groupId: string;
  label: string;
  value: string;
  error?: string;
};
// "Endre antall" (Story 8.10): the Group, the Count the field opened with, and its text.
type Counting = { groupId: string; was: number; value: string; error?: string };
// A rename, discard or restore failure, shown at the top of that Group's card.
type CardFailure = { groupId: string; failure: Failure };
type Op = "merge" | "move" | "new" | "discard" | "restore";

// Also under the mark button and in the lock dialog (Story 5.5).
export function FailureNotice({
  failure,
  gameId,
  className,
}: {
  failure: Failure;
  gameId: string;
  className?: string;
}) {
  const t = useT();
  return (
    <Notice tone="danger" className={className}>
      {failure === "locked" ? (
        <>
          {t("review.alreadyLocked")}{" "}
          <Link href={`/spill/${gameId}`} className="underline">
            {t("review.toGame")}
          </Link>
        </>
      ) : (
        t("review.notSaved")
      )}
    </Notice>
  );
}

// The Board, Ikke på brettet and Forkastet sections with Group or Answer selection, the
// SelectionBar, each card's Group menu, the inline rename and count fields, "Legg til
// svar" and "Angre forkasting" (FR-20, FR-21, UX-DR10, UX-DR11, UX-DR12, UX-DR18, Story
// 8.10). The page keys this by Question, so a Question change clears the selection.
export function ReviewGroups({
  gameId,
  questionId,
  board,
  below,
  discarded,
}: {
  gameId: string;
  questionId: string;
  board: ReviewGroup[];
  below: ReviewGroup[];
  discarded: ReviewGroup[];
}) {
  const t = useT();
  const router = useRouter();
  const barRef = useRef<HTMLDivElement>(null);
  // Group selection and Answer selection are mutually exclusive (UX-DR11).
  const [selected, setSelected] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [target, setTarget] = useState<string>();
  const [failure, setFailure] = useState<Failure>();
  const [done, setDone] = useState<Done>();
  const [renaming, setRenaming] = useState<Renaming>();
  const [counting, setCounting] = useState<Counting>();
  const [cardFailure, setCardFailure] = useState<CardFailure>();
  const [op, setOp] = useState<Op>();
  // The Group a pending discard or restore acts on; selection operations have none.
  const [busyId, setBusyId] = useState<string>();
  const [pending, startTransition] = useTransition();
  // A rename, count or add save: the field stays while it runs.
  const [renamePending, startRename] = useTransition();

  // Field errors through the polite region: a changed description under the focused field
  // is not read again (WCAG 4.1.3). Cleared before each save, so a repeat is announced.
  const announce = (text?: string) => setDone(text ? { text } : undefined);

  // After the refreshed list has committed: focus moves to the affected Group.
  useEffect(() => {
    if (!done?.focus) return;
    const el = document.querySelector(done.focus);
    if (el instanceof HTMLInputElement) el.focus();
    else focusHeading(el);
  }, [done]);

  function toggleGroup(id: string) {
    if (pending) return;
    setFailure(undefined);
    setAnswers([]);
    setSelected((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  }

  function toggleChip(ids: string[]) {
    if (pending) return;
    setFailure(undefined);
    setSelected([]);
    setAnswers((current) =>
      current.includes(ids[0])
        ? current.filter((x) => !ids.includes(x))
        : [...current, ...ids],
    );
  }

  // The bar unmounts, so focus that was in it goes back to the first ticked checkbox.
  function clear() {
    if (pending) return;
    const inBar = barRef.current?.contains(document.activeElement);
    const first = selected[0]
      ? `velg-${selected[0]}`
      : answers[0] && `velg-svar-${answers[0]}`;
    setSelected([]);
    setAnswers([]);
    setFailure(undefined);
    if (inBar && first) document.getElementById(first)?.focus();
  }

  // React listens on document too (App Router), so stopPropagation cannot stop this
  // listener; an Esc the menu or the rename field handled is defaultPrevented.
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape" && !event.defaultPrevented) clear();
  });
  const hasSelection = selected.length > 0 || answers.length > 0;
  useEffect(() => {
    if (!hasSelection) return;
    const listener = (event: KeyboardEvent) => onKey(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [hasSelection]);

  // While the sticky bar shows, focus and scrolling stop above it (WCAG 2.4.11): the
  // page's scroll padding follows the bar's height plus its 16 px offset and 16 px of air.
  // When it appears, the control just ticked is lifted clear of it.
  useEffect(() => {
    const bar = barRef.current;
    if (!hasSelection || !bar) return;
    const root = document.documentElement;
    const pad = () =>
      (root.style.scrollPaddingBottom = `${bar.offsetHeight + 32}px`);
    pad();
    const observer = new ResizeObserver(pad);
    observer.observe(bar);
    document.activeElement?.scrollIntoView({ block: "nearest" });
    return () => {
      observer.disconnect();
      root.style.scrollPaddingBottom = "";
    };
  }, [hasSelection]);

  // A stale view (the Groups changed elsewhere): show the saved state.
  function stale() {
    setSelected([]);
    setAnswers([]);
    setRenaming(undefined);
    setCounting(undefined);
    setCardFailure(undefined);
    // With every Group discarded there is no Board section.
    focusHeading(
      document.getElementById("pa-brettet") ??
        document.getElementById("forkastet"),
    );
    router.refresh();
  }

  // Pessimistic: waits for the server; the success state commits with the refreshed list.
  // A card operation (discard, restore) names its Group: that card is busy and shows the
  // failure; the others show it in the SelectionBar.
  function run<T>(
    kind: Op,
    request: () => Promise<ActionResult<T>>,
    onSuccess: (data: T) => void,
    card?: string,
  ) {
    if (pending || renamePending) return;
    setOp(kind);
    setBusyId(card);
    setFailure(undefined);
    setCardFailure(undefined);
    // An open rename or count field is cancelled: its Group may be gone after the edit.
    setRenaming(undefined);
    setCounting(undefined);
    // Empties the live region, so an identical sentence is announced again.
    setDone(undefined);
    startTransition(async () => {
      const result = await callAction(request);
      startTransition(() => {
        if (result?.ok) {
          setSelected([]);
          setAnswers([]);
          onSuccess(result.data);
        } else if (result?.code === "NOT_FOUND") stale();
        else {
          const failure = result?.code === "WRONG_STATE" ? "locked" : "retry";
          if (card) setCardFailure({ groupId: card, failure });
          else setFailure(failure);
        }
      });
    });
  }

  const merge = () =>
    run(
      "merge",
      () => mergeGroups({ gameId, groupIds: selected }),
      (m) =>
        setDone({
          text: t("review.merged", {
            label: m.label,
            count: groupCount(m.count, m.adjusted, t),
            place: place(m.position, t),
          }),
          focus: `#gruppe-${m.groupId}`,
        }),
    );

  // One selected Group moves whole: all its Answers go, and the emptied Group with them
  // (Story 8.10). The target keeps its label: the server freezes it when a move empties its source.
  const movingGroup =
    selected.length === 1
      ? [...board, ...below].find((g) => g.id === selected[0])
      : undefined;
  const moving = movingGroup
    ? movingGroup.chips.flatMap((c) => c.ids)
    : selected.length === 0
      ? answers
      : [];

  const move = (groupId?: string) =>
    run(
      groupId ? "move" : "new",
      () => moveAnswers({ gameId, answerIds: moving, groupId }),
      (m) => {
        if (movingGroup)
          return setDone({
            text: t("review.movedGroup", {
              from: movingGroup.label,
              label: m.label,
              count: groupCount(m.count, m.adjusted, t),
              place: place(m.position, t),
            }),
            focus: `#gruppe-${m.groupId}`,
          });
        if (!m.created)
          return setDone({
            text: t("review.moved", {
              answers: answerCount(m.moved, t),
              label: m.label,
            }),
            focus: `#gruppe-${m.groupId}`,
          });
        setRenaming({ groupId: m.groupId, label: m.label, value: m.label });
        setDone({
          text: t("review.newGroupMade", { label: m.label }),
          focus: "[data-rename-field]",
        });
      },
    );

  const discard = (g: ReviewGroup) =>
    run(
      "discard",
      () => discardGroup({ gameId, groupId: g.id }),
      (d) =>
        setDone({
          text: t("review.discardedDone", { label: d.label }),
          focus: `#gruppe-${d.groupId}`,
        }),
      g.id,
    );

  const restore = (g: ReviewGroup) =>
    run(
      "restore",
      () => restoreGroup({ gameId, groupId: g.id }),
      (d) =>
        setDone({
          text: t("review.restored", { label: d.label }),
          focus: `#gruppe-${d.groupId}`,
        }),
      g.id,
    );

  // From the Group menu or a label click; replaces any other open rename, unannounced.
  function openRename(g: ReviewGroup) {
    if (pending || renamePending) return;
    setCardFailure(undefined);
    setCounting(undefined);
    setRenaming({ groupId: g.id, label: g.label, value: g.label });
    setDone({ focus: "[data-rename-field]" });
  }

  // "Endre antall" from the Group menu (Story 8.10); one inline field at a time.
  function openCount(g: ReviewGroup) {
    if (pending || renamePending) return;
    setCardFailure(undefined);
    setRenaming(undefined);
    setCounting({ groupId: g.id, was: g.count, value: String(g.count) });
    setDone({ focus: "[data-count-field]" });
  }

  function closeCount(text?: string, groupId = counting?.groupId) {
    setCounting(undefined);
    setCardFailure(undefined);
    setDone({ text, focus: `#gruppe-${groupId}` });
  }

  // Esc on the field or its buttons cancels; it never reaches the selection's listener.
  function onCountKey(event: ReactKeyboardEvent) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    if (!renamePending) closeCount();
  }

  // "Lagre" or Enter in the field.
  function saveCount(event: FormEvent) {
    event.preventDefault();
    if (!counting || renamePending) return;
    const { groupId, value } = counting;
    // Unchanged, as for rename: no edit is counted and the reviewed mark stays.
    if (Number(value) === counting.was) return closeCount();
    setCounting({ ...counting, error: undefined });
    setCardFailure(undefined);
    setDone(undefined);
    startRename(async () => {
      const result = await callAction(() =>
        setGroupCount({ gameId, groupId, count: value }),
      );
      startRename(() => {
        if (result?.ok)
          closeCount(
            t("review.countSaved", {
              count: result.data.count,
              place: place(result.data.position, t),
            }),
            groupId,
          );
        else if (result?.code === "NOT_FOUND") stale();
        else if (
          result?.code === "INVALID_INPUT" &&
          result.fieldErrors?.count
        ) {
          const error = result.fieldErrors.count;
          setCounting((c) => c && { ...c, error });
          announce(error);
        } else
          setCardFailure({
            groupId,
            failure: result?.code === "WRONG_STATE" ? "locked" : "retry",
          });
      });
    });
  }

  function closeRename(text?: string) {
    if (!renaming) return;
    setRenaming(undefined);
    setCardFailure(undefined);
    setDone({ text, focus: `#gruppe-${renaming.groupId}` });
  }

  function onRenameKey(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (!renaming) return;
    if (event.key === "Escape") {
      // Never reaches the selection's Esc listener on document.
      event.preventDefault();
      event.stopPropagation();
      // While saving, the field stays so a failure can still show in it.
      if (!renamePending) closeRename();
      return;
    }
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (renamePending) return;
    const label = renaming.value.trim();
    if (label === renaming.label) return closeRename();
    setRenaming({ ...renaming, error: undefined });
    setCardFailure(undefined);
    setDone(undefined);
    startRename(async () => {
      const result = await callAction(() =>
        renameGroup({ gameId, groupId: renaming.groupId, label }),
      );
      startRename(() => {
        if (result?.ok) closeRename(t("review.renamed"));
        else if (result?.code === "NOT_FOUND") stale();
        else if (
          result?.code === "INVALID_INPUT" &&
          result.fieldErrors?.label
        ) {
          const error = result.fieldErrors.label;
          setRenaming((r) => r && { ...r, error });
          announce(error);
        } else
          setCardFailure({
            groupId: renaming.groupId,
            failure: result?.code === "WRONG_STATE" ? "locked" : "retry",
          });
      });
    });
  }

  const notice = (g: ReviewGroup) =>
    cardFailure?.groupId === g.id && (
      <FailureNotice
        failure={cardFailure.failure}
        gameId={gameId}
        className="mb-3"
      />
    );

  const card = (g: ReviewGroup, rank: number, look: "board" | "below") => {
    const ownsSelected = g.chips.some((c) => answers.includes(c.ids[0]));
    const editing = renaming?.groupId === g.id ? renaming : undefined;
    const countingThis = counting?.groupId === g.id ? counting : undefined;
    return (
      <GroupCard
        key={g.id}
        rank={rank}
        look={look}
        {...g}
        selected={selected.includes(g.id)}
        busy={
          pending &&
          (busyId ? busyId === g.id : selected.includes(g.id) || ownsSelected)
        }
        onToggle={() => toggleGroup(g.id)}
        chipSelected={(c) => answers.includes(c.ids[0])}
        onToggleChip={(c) => toggleChip(c.ids)}
        notice={notice(g)}
        onLabelClick={() => openRename(g)}
        actions={
          <GroupMenu
            groupId={g.id}
            label={g.label}
            busy={pending || renamePending}
            onRename={() => openRename(g)}
            onCount={() => openCount(g)}
            onDiscard={() => discard(g)}
          />
        }
        countEdit={
          countingThis && (
            // Buttons as well as Enter: a phone's number pad has no Return key.
            <form
              noValidate
              onSubmit={saveCount}
              onKeyDown={onCountKey}
              className="w-56 whitespace-normal"
            >
              <TextField
                name="count"
                label={t("review.count")}
                aria-label={t("review.countFor", { label: g.label })}
                data-count-field=""
                inputMode="numeric"
                value={countingThis.value}
                autoComplete="off"
                error={countingThis.error}
                helper={
                  g.people > 0
                    ? t("review.countHelper", { people: people(g.people, t) })
                    : undefined
                }
                onChange={(e) =>
                  setCounting({ ...countingThis, value: e.target.value })
                }
                onFocus={(e) => e.currentTarget.select()}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  type="submit"
                  variant="secondary"
                  pending={renamePending}
                  pendingLabel={t("review.saving")}
                >
                  {t("review.save")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => !renamePending && closeCount()}
                >
                  {t("review.cancel")}
                </Button>
              </div>
            </form>
          )
        }
        rename={
          editing && (
            <TextField
              name="label"
              label={t("review.groupName")}
              data-rename-field=""
              value={editing.value}
              maxLength={LABEL_MAX}
              autoComplete="off"
              error={editing.error}
              counter={`${editing.value.length}/${LABEL_MAX}`}
              onChange={(e) =>
                setRenaming({ ...editing, value: e.target.value })
              }
              // Selected, so typing replaces the default label.
              onFocus={(e) => e.currentTarget.select()}
              onKeyDown={onRenameKey}
              className="min-w-0 flex-1"
            />
          )
        }
      />
    );
  };

  const n = selected.length;
  // Board then below: the ranked order, which sorts by Count. A Group that already
  // holds every Answer to move is left out (the moving Group itself included), so a move
  // always moves something; with nothing to move (a Host-added Group) there is no list.
  const options =
    moving.length === 0
      ? []
      : [...board, ...below].filter(
          (g) => !moving.every((id) => g.chips.some((c) => c.ids.includes(id))),
        );
  // The chosen Group, or the first while it is unset or gone after a refresh.
  const targetId = options.some((g) => g.id === target)
    ? target!
    : options[0]?.id;

  return (
    <>
      {board.length > 0 && (
        <section aria-labelledby="pa-brettet" className="mt-8">
          <h3 id="pa-brettet" className="text-title">
            {t("review.onBoard", { groups: groups(board.length, t) })}
          </h3>
          <ol className="mt-3 flex flex-col gap-2">
            {board.map((g, i) => card(g, i + 1, "board"))}
          </ol>
        </section>
      )}

      <AddGroup
        gameId={gameId}
        questionId={questionId}
        busy={pending || renamePending}
        onAdded={(m) =>
          setDone({
            text: t("review.added", {
              label: m.label,
              count: m.count,
              place: place(m.position, t),
            }),
            focus: `#gruppe-${m.groupId}`,
          })
        }
        announce={announce}
        onStale={stale}
      />

      {below.length > 0 && (
        <>
          <p className="mt-8 border-t-2 border-line-strong pt-2 text-label">
            {t("review.belowLine")}
          </p>
          <section aria-labelledby="ikke-pa-brettet" className="mt-6">
            <h3 id="ikke-pa-brettet" className="text-title">
              {t("review.offBoard", { groups: groups(below.length, t) })}
            </h3>
            <p className="mt-1 max-w-prose">{t("review.offBoardHelp")}</p>
            {/* Numbered on from the Board, so list position matches the card's rank. */}
            <ol start={BOARD_SIZE + 1} className="mt-3 flex flex-col gap-2">
              {below.map((g, i) => card(g, BOARD_SIZE + i + 1, "below"))}
            </ol>
          </section>
        </>
      )}

      {discarded.length > 0 && (
        <section aria-labelledby="forkastet" className="mt-8">
          <h3 id="forkastet" className="text-title">
            {t("review.discarded", { groups: groups(discarded.length, t) })}
          </h3>
          <ul className="mt-3 flex flex-col gap-2">
            {discarded.map((g) => (
              <GroupCard
                key={g.id}
                look="discarded"
                {...g}
                busy={pending && busyId === g.id}
                notice={notice(g)}
                actions={
                  <Button
                    type="button"
                    variant="secondary"
                    pending={pending && busyId === g.id}
                    pendingLabel={t("review.restoring")}
                    onClick={() => restore(g)}
                  >
                    {t("review.undoDiscard")}
                    <span className="sr-only">
                      {" "}
                      {t("review.undoDiscardOf", { label: g.label })}
                    </span>
                  </Button>
                }
              />
            ))}
          </ul>
        </section>
      )}

      {hasSelection && (
        <div
          ref={barRef}
          data-selection-bar=""
          className="sticky bottom-4 z-10 mt-8 rounded-lg bg-ink p-4 text-surface shadow-lg [&_:focus-visible]:outline-focus-inverse"
        >
          {failure && (
            // The Notice is light, so its link takes the dark ring back (DESIGN contrast table).
            <FailureNotice
              failure={failure}
              gameId={gameId}
              className="mb-4 [&_a:focus-visible]:outline-focus-ring"
            />
          )}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="text-title">
              {t("review.selected", {
                what: n > 0 ? groups(n, t) : answerCount(answers.length, t),
              })}
            </p>
            <div className="ml-auto flex flex-wrap items-center gap-3">
              {/* With a move list, the hint names nothing the Host can do here. */}
              {n === 1 && !targetId && <p>{t("review.pickTwo")}</p>}
              {n > 1 && (
                <Button
                  type="button"
                  variant="inverse"
                  pending={pending && op === "merge"}
                  pendingLabel={t("review.merging")}
                  onClick={merge}
                >
                  {t("review.mergeN", { n })}
                </Button>
              )}
              {/* Ticked Answers, or one whole Group (Story 8.10). */}
              {n <= 1 && targetId && (
                <>
                  <label htmlFor="flytt-til">{t("review.moveTo")}</label>
                  <select
                    id="flytt-til"
                    value={targetId}
                    onChange={(e) => setTarget(e.target.value)}
                    className="min-h-11 max-w-64 rounded-md bg-surface px-3 text-ink"
                  >
                    {options.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label} ({g.count})
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="inverse"
                    pending={pending && op === "move"}
                    pendingLabel={t("review.moving")}
                    onClick={() => move(targetId)}
                  >
                    {t("review.move")}
                  </Button>
                </>
              )}
              {n === 0 && (
                <Button
                  type="button"
                  variant="inverse"
                  pending={pending && op === "new"}
                  pendingLabel={t("review.creatingGroup")}
                  onClick={() => move()}
                >
                  {t("review.newGroup")}
                </Button>
              )}
              <Button type="button" variant="inverse" onClick={clear}>
                {t("review.clearSelection")}
              </Button>
            </div>
          </div>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {done?.text}
      </p>
    </>
  );
}

type Adding = { label: string; count: string; errors: Record<string, string> };

// "Legg til svar" (Story 8.10): a Group the Host types, with a label and a Count and no
// Answers. A disclosure under the Board; Esc or "Avbryt" closes it and returns focus.
function AddGroup({
  gameId,
  questionId,
  busy,
  onAdded,
  onStale,
  announce,
}: {
  gameId: string;
  questionId: string;
  busy: boolean;
  onAdded: (m: MergeResult) => void;
  onStale: () => void;
  announce: (text?: string) => void;
}) {
  const t = useT();
  const [adding, setAdding] = useState<Adding>();
  const [failure, setFailure] = useState<Failure>();
  const [pending, startTransition] = useTransition();
  const openRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // What takes focus once the render it waits for is done: the first invalid field (else
  // the first field) when the form opens or a save fails, the button when it closes.
  const focusAfter = useRef<"field" | "open" | null>(null);

  useEffect(() => {
    const target = focusAfter.current;
    focusAfter.current = null;
    const form = formRef.current;
    if (target === "open") openRef.current?.focus();
    else if (target === "field" && form)
      (
        form.querySelector<HTMLInputElement>('[aria-invalid="true"]') ??
        form.querySelector<HTMLInputElement>("input")
      )?.focus();
  }, [adding]);

  function open() {
    if (busy) return;
    focusAfter.current = "field";
    setFailure(undefined);
    setAdding({ label: "", count: "", errors: {} });
  }

  function close() {
    focusAfter.current = "open";
    setAdding(undefined);
    setFailure(undefined);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!adding || pending) return;
    setFailure(undefined);
    announce();
    startTransition(async () => {
      const result = await callAction(() =>
        addGroup({
          gameId,
          questionId,
          label: adding.label,
          count: adding.count,
        }),
      );
      startTransition(() => {
        if (result?.ok) {
          setAdding(undefined);
          onAdded(result.data);
        } else if (result?.code === "NOT_FOUND") {
          setAdding(undefined);
          onStale();
        } else if (result?.code === "INVALID_INPUT" && result.fieldErrors) {
          const errors = result.fieldErrors;
          // Focus goes to the first invalid field, which is a no-op when it is already there.
          focusAfter.current = "field";
          setAdding((a) => a && { ...a, errors });
          announce(errors.label || errors.count);
        } else setFailure(result?.code === "WRONG_STATE" ? "locked" : "retry");
      });
    });
  }

  if (!adding)
    return (
      <Button
        ref={openRef}
        type="button"
        variant="secondary"
        aria-disabled={busy || undefined}
        onClick={open}
        className="mt-6"
      >
        {t("review.addAnswer")}
      </Button>
    );

  return (
    <form
      ref={formRef}
      noValidate
      aria-labelledby="legg-til-svar"
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        if (!pending) close();
      }}
      className="mt-6 rounded-md border border-line bg-surface p-4"
    >
      <h3 id="legg-til-svar" className="text-title">
        {t("review.addAnswer")}
      </h3>
      <p className="mt-1 max-w-prose text-body-sm text-ink-muted">
        {t("review.addHint")}
      </p>
      <div className="mt-3 flex flex-wrap items-start gap-3">
        <TextField
          name="label"
          label={t("review.answer")}
          value={adding.label}
          maxLength={LABEL_MAX}
          autoComplete="off"
          error={adding.errors.label}
          counter={`${adding.label.length}/${LABEL_MAX}`}
          onChange={(e) =>
            setAdding({
              ...adding,
              label: e.target.value,
              errors: { ...adding.errors, label: "" },
            })
          }
          className="min-w-0 flex-1 basis-60"
        />
        <TextField
          name="count"
          label={t("review.count")}
          inputMode="numeric"
          value={adding.count}
          autoComplete="off"
          // A line like the label's counter, so the two errors line up.
          helper={t("review.countRange")}
          error={adding.errors.count}
          onChange={(e) =>
            setAdding({
              ...adding,
              count: e.target.value,
              errors: { ...adding.errors, count: "" },
            })
          }
          className="w-28"
        />
      </div>
      {failure && (
        <FailureNotice failure={failure} gameId={gameId} className="mt-3" />
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          type="submit"
          variant="secondary"
          pending={pending}
          pendingLabel={t("review.adding")}
        >
          {t("review.add")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => !pending && close()}
        >
          {t("review.cancel")}
        </Button>
      </div>
    </form>
  );
}
