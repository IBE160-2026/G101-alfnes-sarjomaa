"use client";

import { deleteGame } from "@/app/spill/[id]/actions";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useT } from "@/components/LocaleProvider";
import { Notice } from "@/components/Notice";
import { useFormAction } from "@/components/useFormAction";

export function DeleteGame({
  gameId,
  title,
}: {
  gameId: string;
  title: string;
}) {
  const t = useT();
  // No fields: every failure shows in the notice inside the dialog.
  const { state, submit, pending, noticeRef, showNotice } =
    useFormAction(deleteGame);

  return (
    <ConfirmDialog
      triggerLabel={t("games.deleteGame")}
      triggerVariant="secondary-danger"
      title={t("games.deleteTitle", { title })}
      busy={pending}
      confirm={
        <form action={submit}>
          <input type="hidden" name="gameId" value={gameId} />
          <Button
            type="submit"
            variant="danger"
            pending={pending}
            pendingLabel={t("games.deleting")}
          >
            {t("games.deleteConfirm")}
          </Button>
        </form>
      }
    >
      <p>{t("games.deleteBody")}</p>
      {showNotice && (
        <Notice tone="danger" ref={noticeRef} tabIndex={-1}>
          {state?.message}
        </Notice>
      )}
    </ConfirmDialog>
  );
}
