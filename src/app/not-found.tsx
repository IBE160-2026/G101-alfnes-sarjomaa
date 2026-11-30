import type { Metadata } from "next";
import Link from "next/link";
import { HostChrome } from "@/components/HostChrome";
import * as auth from "@/server/auth";
import { env } from "@/server/env";
import { getT } from "@/server/locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("common.notFoundTitle") };
}

export default async function NotFound() {
  const signedIn = await auth.hasSessionCookie();
  const t = await getT();
  return (
    <HostChrome signedIn={signedIn} demo={env.DEMO_MODE}>
      <h1 className="text-display">{t("common.notFoundHeading")}</h1>
      <p className="mt-6">
        <Link
          href={signedIn ? "/spill" : "/"}
          className="inline-flex min-h-11 items-center text-primary underline"
        >
          {t(signedIn ? "common.myGames" : "common.toFrontPage")}
        </Link>
      </p>
    </HostChrome>
  );
}
