import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { register } from "@/app/registrer/actions";
import { AccountForm } from "@/components/AccountForm";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { env } from "@/server/env";
import { getT } from "@/server/locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("auth.register") };
}

// Rendered per request, so a build-time snapshot of REGISTRATION_CODE never hides the field.
export default async function RegisterPage() {
  await connection();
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
      <h1 className="mt-6 text-display">{t("auth.register")}</h1>
      <AccountForm
        mode="register"
        askCode={env.REGISTRATION_CODE !== undefined}
        action={register}
      />
    </main>
  );
}
