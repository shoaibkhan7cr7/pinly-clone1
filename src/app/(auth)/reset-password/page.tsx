import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return <AuthCard title="Choose a new password" subtitle="Enter a new password for your account" footer={<Link href="/login" className="font-semibold hover:underline">Back to login</Link>}><ResetPasswordForm /></AuthCard>;
}
