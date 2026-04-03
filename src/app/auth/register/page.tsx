import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-6 py-16">
      <div className="grid w-full max-w-5xl gap-8 rounded-[2rem] border border-stone-200 bg-white p-8 shadow-sm md:grid-cols-[1.1fr_0.9fr] md:p-10">
        <section className="rounded-[1.5rem] bg-amber-100 p-8 text-stone-900">
          <p className="text-sm uppercase tracking-[0.2em] text-amber-800">
            Registro manual
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight">
            Crea tu cuenta customer directamente en Trazaje Web.
          </h1>
          <div className="mt-8 space-y-4 text-sm leading-7 text-stone-700">
            <p>
              En esta fase las cuentas creadas manualmente se registran en la tabla
              `users`, con hash seguro de contrasena y rol `customer` por defecto.
            </p>
            <p>
              Luego iniciaremos sesion automaticamente para que puedas validar el
              flujo completo sin pasos extra.
            </p>
            <p>
              La verificacion por correo sera opcional al crear la cuenta, pero la
              tendremos presente para futuras acciones protegidas como anadir al
              carrito.
            </p>
          </div>
        </section>

        <section className="flex flex-col justify-center rounded-[1.5rem] border border-stone-200 p-8">
          <div className="mb-8 space-y-2">
            <h2 className="text-2xl font-semibold text-stone-900">Crear cuenta</h2>
            <p className="text-sm leading-6 text-stone-600">
              Este formulario crea usuarios manuales listos para autenticarse por
              correo y contrasena.
            </p>
          </div>

          <RegisterForm />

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
