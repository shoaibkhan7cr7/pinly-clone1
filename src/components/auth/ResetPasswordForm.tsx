"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8 || password.length > 72) { setMessage("Password must be between 8 and 72 characters."); return; }
    if (password !== confirm) { setMessage("Passwords do not match."); return; }
    if (!isSupabaseConfigured) { setMessage("Password reset is not configured."); return; }
    setPending(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setMessage("Your reset link is invalid or expired. Please request a new one."); return; }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) { setMessage(error.message); return; }
      await supabase.auth.signOut();
      router.replace("/login?passwordUpdated=1");
      router.refresh();
    } catch { setMessage("Could not update your password. Please try again."); }
    finally { setPending(false); }
  }
  return <form onSubmit={submit} className="flex flex-col gap-4">
    <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} hint="At least 8 characters" />
    <Input label="Confirm password" type="password" autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} />
    {message && <p role="alert" className="text-sm text-accent">{message}</p>}
    <Button type="submit" size="lg" fullWidth loading={pending}>Update password</Button>
  </form>;
}
