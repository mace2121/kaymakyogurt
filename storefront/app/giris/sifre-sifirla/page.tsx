import Link from "next/link";

import { PasswordResetForm } from "@/components/account/password-reset-form";
import { buttonStyles } from "@/components/ui/button";

type ResetPasswordPageProps = {
  searchParams: Promise<{
    token?: string;
    email?: string;
    returnTo?: string;
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token, email, returnTo } = await searchParams;
  const safeReturnTo = returnTo?.startsWith("/") ? returnTo : "/hesabim";

  if (!token) {
    return (
      <div className="mx-auto max-w-2xl py-8 sm:py-10">
        <section className="rounded-xl border border-border bg-background p-6 sm:p-8">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Geçersiz bağlantı
            </p>
            <h1 className="font-serif text-[2.2rem] font-semibold leading-[0.95] md:text-[2.7rem]">
              Sıfırlama bağlantısı bulunamadı
            </h1>
            <p className="text-sm leading-7 text-muted-foreground md:text-base">
              Yeni bir sıfırlama bağlantısı oluşturmak için tekrar istek gönderebilirsin.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              className={buttonStyles({ size: "lg" })}
              href={`/giris/sifremi-unuttum?returnTo=${encodeURIComponent(safeReturnTo)}`}
            >
              Yeni bağlantı iste
            </Link>
            <Link
              className={buttonStyles({ size: "lg", variant: "outline" })}
              href={`/giris?returnTo=${encodeURIComponent(safeReturnTo)}`}
            >
              Girişe dön
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-10">
      <PasswordResetForm email={email} returnTo={safeReturnTo} token={token} />
    </div>
  );
}
