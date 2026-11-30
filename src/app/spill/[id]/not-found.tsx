import Link from "next/link";
import { getT } from "@/server/locale";

// One page for missing, foreign and malformed Game IDs alike (FR-1, AD-5).
export default async function GameNotFound() {
  const t = await getT();
  return (
    <>
      <h1 className="text-display">{t("error.NOT_FOUND")}</h1>
      <p className="mt-6">
        <Link
          href="/spill"
          className="inline-flex min-h-11 items-center text-primary underline"
        >
          {t("common.myGames")}
        </Link>
      </p>
    </>
  );
}
