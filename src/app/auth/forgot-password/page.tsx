import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-6 py-16">
      <div className="grid w-full max-w-5xl gap-8 rounded-[2rem] border border-stone-200 bg-white p-8 shadow-sm md:grid-cols-[1.1fr_0.9fr] md:p-10">
        <section className="rounded-[1.5rem] bg-stone-900 p-8 text-stone-50">
          <p className="text-sm uppercase tracking-[0.2em] text-stone-300">
            Recuperacion de acceso
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight">
            Cambia tu contrasena por correo cuando lo necesites.
          </h1>
          <div className="mt-8 space-y-4 text-sm leading-7 text-stone-300">
            <p>
              Enviaremos un enlace temporal a tu correo. Ese enlace servira una sola
              vez y vencera automaticamente.
            </p>
          </div>
        </section>

        <section className="flex flex-col justify-center rounded-[1.5rem] border border-stone-200 p-8">
          <div className="mb-8 space-y-2">
            <h2 className="text-2xl font-semibold text-stone-900">
              Olvide mi contrasena
            </h2>
            <p className="text-sm leading-6 text-stone-600">
              Ingresa tu correo y te enviaremos un enlace para restablecerla.
            </p>
          </div>

          <ForgotPasswordForm />

          <div className="mt-6">
            <Link href="/" className="text-sm text-stone-600 transition hover:text-stone-900">
              Volver al inicio
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
