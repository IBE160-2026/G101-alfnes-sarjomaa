"use client";

import { useT } from "@/components/LocaleProvider";
import type { GameState } from "@/lib/game-state";
import type { MessageKey } from "@/lib/i18n";

// Fixed word and colors per state (DESIGN.md): the word carries the state, not the color.
const BADGES: Record<GameState, { word: MessageKey; className: string }> = {
  draft: { word: "games.statusDraft", className: "bg-surface-sunken text-ink" },
  collecting: {
    word: "games.statusCollecting",
    className: "bg-primary-soft text-primary",
  },
  grouping: {
    word: "games.statusGrouping",
    className: "bg-warning-soft text-warning",
  },
  in_review: {
    word: "games.statusInReview",
    className: "bg-warning-soft text-warning",
  },
  ready: {
    word: "games.statusReady",
    className: "bg-success-soft text-success",
  },
  playing: {
    word: "games.statusPlaying",
    className: "bg-primary-soft text-primary",
  },
  played: {
    word: "games.statusPlayed",
    className: "bg-surface-sunken text-ink-muted",
  },
};

export function StatusBadge({ state }: { state: GameState }) {
  const t = useT();
  const { word, className } = BADGES[state];
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-label ${className}`}
    >
      {t(word)}
    </span>
  );
}
