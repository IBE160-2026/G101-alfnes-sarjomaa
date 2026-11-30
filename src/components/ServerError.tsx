"use client";

import { Button } from "@/components/Button";
import { useT } from "@/components/LocaleProvider";

// The 500 body shared by every error boundary. Client components cannot export
// metadata, so the <title> is set here; React hoists it into <head>.
export function ServerError({ retry }: { retry: () => void }) {
  const t = useT();
  return (
    <>
      <title>{`${t("common.serverErrorTitle")} – Toppsvar`}</title>
      <h1 className="text-display">{t("error.INTERNAL")}</h1>
      <Button
        type="button"
        variant="primary"
        onClick={() => retry()}
        className="mt-8"
      >
        {t("common.retry")}
      </Button>
    </>
  );
}
