import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";

// Never proxy an arbitrary path: first resolve the pin through the caller's RLS.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
  if (!isSupabaseConfigured || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return new NextResponse(null, { status: 404, headers });
  }
  try {
    const supabase = await createClient();
    const { data: pin, error } = await supabase.from("pins").select("user_id, image_path").eq("id", id).maybeSingle();
    if (error || !pin || !pin.image_path.startsWith(`${pin.user_id}/`)) {
      return new NextResponse(null, { status: 404, headers });
    }
    const { data, error: signError } = await createAdminClient().storage.from("pins").createSignedUrl(pin.image_path, 60);
    if (signError || !data?.signedUrl) return new NextResponse(null, { status: 404, headers });
    return NextResponse.redirect(data.signedUrl, { status: 307, headers });
  } catch {
    return new NextResponse(null, { status: 503, headers });
  }
}
