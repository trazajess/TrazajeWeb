import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

type LoginPageProps = {
  searchParams?: Promise<{
    callbackUrl?: string;
    error?: string;
    reset?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-6 py-16">
      <div className="grid w-full max-w-5xl gap-8 rounded-[2rem] border border-stone-200 bg-white p-8 shadow-sm md:grid-cols-[1.1fr_0.9fr] md:p-10">
        <section className="rounded-[1.5rem] bg-stone-900 p-8 text-stone-50">
          <p className="text-sm uppercase tracking-[0.2em] text-stone-300">
            Trazaje Web
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight">
            Base de autenticacion lista para crecer por fases.
          </h1>
          <div className="mt-8 space-y-4 text-sm leading-7 text-stone-300">
            <p>
              En esta fase dejamos activa la infraestructura de sesion y el login
              por credenciales contra tu tabla `users`.
            </p>
            <p>
              En las siguientes fases agregaremos Google, registro manual,
              recuperacion por correo y redireccion por rol.
            </p>
          </div>
        </section>

        <section className="flex flex-col justify-center rounded-[1.5rem] border border-stone-200 p-8">
          <div className="mb-8 space-y-2">
            <h2 className="text-2xl font-semibold text-stone-900">
              Iniciar sesion
            </h2>
            <p className="text-sm leading-6 text-stone-600">
              Usa un usuario existente en la tabla `users`. El seed de prueba lo
              crearemos en la fase 9.
            </p>
          </div>

          <LoginForm
            callbackUrl={resolvedSearchParams?.callbackUrl}
            authError={resolvedSearchParams?.error}
            googleEnabled={googleEnabled}
            successMessage={
              resolvedSearchParams?.reset === "success"
                ? "La contrasena se cambio correctamente. Ya puedes iniciar sesion."
                : undefined
            }
          />

          <div className="mt-6 flex items-center justify-between gap-4 text-sm text-stone-600">
            <div className="flex flex-col gap-2">
              <Link href="/" className="transition hover:text-stone-900">
                Volver al inicio
              </Link>
              <Link href="/auth/register" className="font-medium text-stone-900 underline">
                Crear cuenta manual
              </Link>
            </div>
            <span className="text-right">
              {googleEnabled
                ? "Google ya esta disponible"
                : "Configura Google Cloud para activar este acceso"}
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
