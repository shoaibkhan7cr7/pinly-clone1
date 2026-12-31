"use client";

import { useEffect, useState } from "react";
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
  const [retryAfter, setRetryAfter] = useState(0);
  useEffect(() => {
    if (retryAfter <= 0) return;
    const timer = window.setTimeout(() => setRetryAfter((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [retryAfter]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || retryAfter > 0) return;
    setMessage("");
    if (!isSupabaseConfigured) { setMessage("Password reset is not configured. Please try again later."); return; }
    setPending(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error?.status === 429) {
        if (error.message.toLowerCase().includes("email rate limit exceeded")) {
          setMessage("The email sending limit has been reached. Please wait up to an hour before requesting another link.");
          setRetryAfter(3600);
        } else {
          setMessage("Too many requests. Please wait at least one minute before trying again.");
          setRetryAfter(60);
        }
      } else if (error) {
        setMessage("Could not send a reset link. Please try again later.");
      } else {
        setMessage("If an account exists for this email, a reset link is on its way. Check your inbox and spam folder. Use the newest link in this browser.");
        setRetryAfter(60);
      }
    } catch {
      setMessage("Could not send a reset link. Please try again later.");
    } finally { setPending(false); }
  }
  return <form onSubmit={submit} className="flex flex-col gap-4">
    <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
    {message && <p role="status" className="text-sm text-ink">{message}</p>}
    <Button type="submit" size="lg" fullWidth loading={pending} disabled={retryAfter > 0}>{retryAfter >= 60 ? `Try again in ${Math.ceil(retryAfter / 60)} min` : retryAfter > 0 ? `Try again in ${retryAfter}s` : "Send reset link"}</Button>
  </form>;
}

