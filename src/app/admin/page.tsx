import Link from "next/link";
import { requireRole } from "@/lib/auth-guards";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { S3ImageManager } from "@/components/admin/s3-image-manager";

export default async function AdminPage() {
  const session = await requireRole("admin");

  return (
    <main className="flex min-h-screen bg-stone-100 px-6 py-16">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 rounded-[2rem] border border-stone-200 bg-white p-8 shadow-sm md:p-10">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-amber-700">
              Dashboard Admin
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">
              Gestion general de Trazaje Web.
            </h1>
          </div>
          <SignOutButton />
        </div>

        <section className="grid gap-4 md:grid-cols-4">
          <article className="rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
            <p className="text-sm text-stone-500">Usuario</p>
            <p className="mt-2 text-lg font-medium text-stone-900">{session.user.name}</p>
          </article>
          <article className="rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
            <p className="text-sm text-stone-500">Rol</p>
            <p className="mt-2 text-lg font-medium uppercase text-stone-900">{session.user.role}</p>
          </article>
          <article className="rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
            <p className="text-sm text-stone-500">Correo</p>
            <p className="mt-2 text-sm font-medium text-stone-900">{session.user.email}</p>
          </article>
          <article className="rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
            <p className="text-sm text-stone-500">Verificado</p>
            <p className="mt-2 text-lg font-medium text-stone-900">
              {session.user.emailVerified ? "Si" : "No"}
            </p>
          </article>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <div className="rounded-[1.5rem] border border-stone-200 p-6">
            <h2 className="text-lg font-semibold">Catalogo</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Aqui conectaremos administracion de productos, colecciones, categorias e imagenes.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-stone-200 p-6">
            <h2 className="text-lg font-semibold">Usuarios</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Este espacio servira para administrar clientes, editores, estados de verificacion y permisos.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-stone-200 p-6">
            <h2 className="text-lg font-semibold">Operaciones</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Mas adelante agregaremos supervision de intentos de checkout por WhatsApp y metricas base.
            </p>
          </div>
        </section>

        <S3ImageManager />

        <Link href="/" className="text-sm font-medium text-stone-700 underline">
          Volver al inicio publico
        </Link>
      </div>
    </main>
  );
}
