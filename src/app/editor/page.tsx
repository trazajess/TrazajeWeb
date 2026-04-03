import Link from "next/link";
import { requireRole } from "@/lib/auth-guards";
import { SignOutButton } from "@/components/auth/sign-out-button";

export default async function EditorPage() {
  const session = await requireRole("editor");

  return (
    <main className="flex min-h-screen bg-stone-100 px-6 py-16">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 rounded-[2rem] border border-stone-200 bg-white p-8 shadow-sm md:p-10">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-emerald-700">
              Dashboard Editor
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">
              Espacio de edicion de catalogo.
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
            <h2 className="text-lg font-semibold">Productos</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Aqui ira la edicion de fichas, descripciones, variantes y precios base.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-stone-200 p-6">
            <h2 className="text-lg font-semibold">Imagenes y documentos</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Este panel quedara listo para subir imagenes y PDFs cuando integremos S3.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-stone-200 p-6">
            <h2 className="text-lg font-semibold">Publicacion</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Desde aqui controlaremos estados como draft, featured y visibilidad para WhatsApp.
            </p>
          </div>
        </section>

        <Link href="/" className="text-sm font-medium text-stone-700 underline">
          Volver al inicio publico
        </Link>
      </div>
    </main>
  );
}
