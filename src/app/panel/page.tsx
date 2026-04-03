import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getPanelRouteByRole } from "@/lib/roles";

export default async function PanelPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login?callbackUrl=/panel");
  }

  redirect(getPanelRouteByRole(session.user.role));
}
