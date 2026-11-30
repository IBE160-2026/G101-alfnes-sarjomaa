"use client";

import { useT } from "@/components/LocaleProvider";
import { ANSWER_SETS_MAX, FEWER_THAN_3 } from "@/lib/limits";

// Static on purpose: no bar, live region or motion. The floor hides arrivals below three;
// from three the count is exact on any reload, which FR-8 accepts (UX-DR6). With a shared
// link the active links are no ceiling, so "av N" goes (Story 8.7).
export function ProgressCount({
  active,
  shared,
  submissions,
}: {
  active: number;
  shared: boolean;
  submissions: number | typeof FEWER_THAN_3;
}) {
  const t = useT();
  const figure =
    submissions === FEWER_THAN_3 ? t("collect.fewerThan3") : submissions;
  return (
    <>
      <p className="mt-4 text-body">
        <span className="font-display text-display tabular-nums">{figure}</span>{" "}
        {shared
          ? t("collect.progressShared")
          : active === 1
            ? t("collect.progressOfOne")
            : t("collect.progressOf", { n: active })}
      </p>
      {/* Exact from three anyway, so the cap reveals nothing more (Story 8.7). */}
      {submissions === ANSWER_SETS_MAX && (
        <p className="mt-2">{t("collect.capReached")}</p>
      )}
      <p className="mt-2 text-body-sm text-ink-muted">
        {t("collect.countOnly")}
      </p>
    </>
  );
}
