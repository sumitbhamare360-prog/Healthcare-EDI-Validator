import { ApiError, apiFetch } from "@/lib/api";
import { cookies } from "next/headers";

export function createServerComponentClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  return {
    auth: {
      getUser: async () => {
        const cookieStore = await cookies();
        const token = cookieStore.get("sb-access-token")?.value;
        if (!token || !url || !anonKey) {
          return { data: { user: null }, error: { message: "No session" } };
        }

        try {
          const user = await apiFetch<{ email?: string; id?: string }>(`${url}/auth/v1/user`, {
            headers: {
              apikey: anonKey,
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          });
          return { data: { user }, error: null };
        } catch (error) {
          const message = error instanceof ApiError ? error.message : "Session invalid";
          return { data: { user: null }, error: { message } };
        }
      },
    },
  };
}
