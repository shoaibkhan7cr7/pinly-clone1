"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function ForgotPasswordForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!isSupabaseConfigured) { setMessage("Password reset is not configured. Please try again later."); return; }
    setPending(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      setMessage(error ? "Could not send a reset link. Please try again later." : "If an account exists for this email, a reset link is on its way. Check your inbox and spam folder.");
    } catch {
      setMessage("Could not send a reset link. Please try again later.");
    } finally { setPending(false); }
  }
  return <form onSubmit={submit} className="flex flex-col gap-4">
    <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
    {message && <p role="status" className="text-sm text-ink">{message}</p>}
    <Button type="submit" size="lg" fullWidth loading={pending}>Send reset link</Button>
  </form>;
}
