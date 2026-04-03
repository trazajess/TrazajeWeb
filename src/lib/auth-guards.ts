import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { AppRole } from "@/lib/roles";
import { getPanelRouteByRole } from "@/lib/roles";

export async function requireSession() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login");
  }

  return session;
}

export async function requireRole(role: AppRole) {
  const session = await requireSession();

  if (session.user.role !== role) {
    redirect(getPanelRouteByRole(session.user.role));
  }

  return session;
}
