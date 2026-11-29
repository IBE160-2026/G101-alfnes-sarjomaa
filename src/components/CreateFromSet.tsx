"use client";

import { Button } from "@/components/Button";
import { Notice } from "@/components/Notice";
import { useFormAction } from "@/components/useFormAction";
import type { Failure } from "@/lib/errors";

// Story 8.9: "Lag spill" for one Question set, through the create form's action with the
// set's name as the title (FR-33). Success redirects to the new Game.
export function CreateFromSet({
  action,
  id,
  name,
}: {
  action: (prev: unknown, formData: FormData) => Promise<Failure>;
  id: string;
  name: string;
}) {
  const { state, submit, pending, formRef, noticeRef } = useFormAction(action);
  return (
    <form ref={formRef} action={submit} className="flex flex-col gap-3">
      <input type="hidden" name="title" value={name} />
      <input type="hidden" name="questionSet" value={id} />
      <Button
        type="submit"
        variant="secondary"
        pending={pending}
        pendingLabel={"Lager spill\u00a0…"}
        className="self-start"
      >
        Lag spill<span className="sr-only"> med «{name}»</span>
      </Button>
      {state && (
        <Notice tone="danger" ref={noticeRef} tabIndex={-1}>
          {state.message}
        </Notice>
      )}
    </form>
  );
}
