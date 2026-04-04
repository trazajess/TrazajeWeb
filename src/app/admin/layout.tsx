import type { ReactNode } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth-guards";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRole("admin");

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 lg:flex-row">
        <aside className="w-full rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm lg:sticky lg:top-8 lg:w-80 lg:self-start">
          <div className="rounded-[1.6rem] bg-gradient-to-br from-[#d9c4a1] via-[#c69b63] to-[#7f5d35] p-5 text-white">
            <p className="text-xs uppercase tracking-[0.25em] text-white/80">
              Trazaje Web
            </p>
            <h1 className="mt-3 text-2xl font-semibold">Panel administrador</h1>
            <p className="mt-3 text-sm leading-7 text-white/90">
              Gestiona catalogo, contenido visual y operaciones del negocio desde
              un solo lugar.
            </p>
          </div>

          <div className="mt-5 rounded-[1.5rem] border border-stone-200 bg-stone-50 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
              Sesion actual
            </p>
            <p className="mt-2 text-lg font-semibold text-stone-900">
              {session.user.name}
            </p>
            <p className="mt-1 text-sm text-stone-600">{session.user.email}</p>
            <p className="mt-3 text-sm text-stone-700">
              Rol: <span className="font-medium uppercase">{session.user.role}</span>
            </p>
          </div>

          <div className="mt-5">
            <AdminNav />
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <Link
              href="/"
              className="rounded-full border border-stone-300 px-4 py-3 text-center text-sm font-medium text-stone-700 transition hover:bg-stone-50"
            >
              Volver al sitio
            </Link>
            <SignOutButton />
          </div>
        </aside>

        <section className="flex-1">{children}</section>
      </div>
    </main>
  );
}
