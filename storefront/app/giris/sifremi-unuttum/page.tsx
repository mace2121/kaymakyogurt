import { PasswordResetRequestForm } from "@/components/account/password-reset-request-form";
import { getCurrentCustomer } from "@/lib/medusa/customer-auth";

type ForgotPasswordPageProps = {
  searchParams: Promise<{
    returnTo?: string;
  }>;
};

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const { returnTo } = await searchParams;
  const safeReturnTo = returnTo?.startsWith("/") ? returnTo : "/hesabim";
  const currentCustomer = await getCurrentCustomer();

  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-10">
      <PasswordResetRequestForm
        initialEmail={currentCustomer?.email}
        returnTo={safeReturnTo}
      />
    </div>
  );
}
