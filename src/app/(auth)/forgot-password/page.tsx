import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return <AuthCard title="Reset your password" subtitle="We’ll email you a reset link" footer={<Link href="/login" className="font-semibold hover:underline">Back to login</Link>}>
    <Suspense fallback={<div className="h-40" />}><ForgotPasswordForm /></Suspense>
  </AuthCard>;
}
