import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import { ResendConfirmation } from "@/components/auth/ResendConfirmation";
import { APP_NAME } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "Log in",
  description: `Log in to ${APP_NAME} to save ideas and build boards.`,
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; checkEmail?: string; email?: string; passwordUpdated?: string }>;
}) {
  const { next, checkEmail, email, passwordUpdated } = await searchParams;
  const signupHref = next ? `/signup?next=${encodeURIComponent(next)}` : "/signup";

  return (
    <AuthCard
      title={`Welcome to ${APP_NAME}`}
      subtitle="Log in to see your ideas"
      next={next}
      footer={
        <>
          Not on {APP_NAME} yet?{" "}
          <Link href={signupHref} className="font-semibold text-ink hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      {passwordUpdated && <p role="status" className="mb-4 rounded-2xl bg-surface-alt px-4 py-3 text-sm">Password updated. You can log in now.</p>}
      {checkEmail && (
        <div className="mb-4 rounded-2xl bg-surface-alt px-4 py-3 text-sm text-ink">
          <p role="status">If you just signed up, check your email for a confirmation link. Already confirmed? You can log in below.</p>
          {email && <ResendConfirmation email={email} />}
        </div>
      )}

      <Suspense fallback={<div className="h-64" />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
