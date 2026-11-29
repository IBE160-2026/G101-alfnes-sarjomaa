import type { Metadata } from "next";
import Link from "next/link";
import { logIn } from "@/app/logg-inn/actions";
import { AccountForm } from "@/components/AccountForm";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Notice } from "@/components/Notice";
import { DEMO_HOST } from "@/lib/demo";
import { env } from "@/server/env";
import { getT } from "@/server/locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("auth.logIn") };
}

export default async function LoginPage({
  searchParams,
}: PageProps<"/logg-inn">) {
  const { utlopt } = await searchParams;
  const t = await getT();
  return (
    <main className="mx-auto max-w-140 px-4 py-24 sm:py-32">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-display text-heading"
        >
          Toppsvar
        </Link>
        <LanguageSwitch />
      </div>
      <h1 className="mt-6 text-display">{t("auth.logIn")}</h1>
      {utlopt === "1" && (
        <Notice tone="info" className="mt-6">
          {t("auth.expired")}
        </Notice>
      )}
      <AccountForm
        mode="login"
        askCode={false}
        action={logIn}
        demo={env.DEMO_MODE ? DEMO_HOST : undefined}
      />
    </main>
  );
}
