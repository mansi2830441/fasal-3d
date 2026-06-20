import { useSessionCtx } from "@/routes/__root";
import type { Session } from "@/lib/api/auth.functions";

export function useSession(): Session | null | undefined {
  return useSessionCtx();
}
