import Link from "next/link";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth();

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f8f4eb_0%,#f4efe5_42%,#f7f6f2_100%)] px-6 py-8 text-stone-900">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-stone-200/80 bg-white/80 px-6 py-5 shadow-[0_20px_60px_rgba(28,25,23,0.06)] backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-amber-800">
              Trazaje Web
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              Moda personalizada con cierre de compra por WhatsApp.
            </h1>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={session?.user ? "/panel" : "/auth/login"}
              className="rounded-full bg-stone-900 px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-stone-700"
            >
              {session?.user ? "Ir a mi panel" : "Iniciar sesion"}
            </Link>
            <Link
              href="/auth/register"
              className="rounded-full border border-stone-300 px-5 py-3 text-center text-sm font-medium text-stone-700 transition hover:bg-white"
            >
              Crear cuenta
            </Link>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2.2rem] border border-stone-200 bg-[radial-gradient(circle_at_top_left,#fde68a_0%,#fff4d1_34%,#ffffff_78%)] p-8 shadow-[0_25px_70px_rgba(28,25,23,0.08)] md:p-12">
            <span className="inline-flex rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-amber-900">
              Landing publica inicial
            </span>
            <h2 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight">
              Descubre colecciones, personaliza detalles y prepara tu pedido con una experiencia simple.
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-700">
              Ya dejamos lista la autenticacion base, el registro manual, el acceso
              con Google y la recuperacion de contrasena. La home ahora funciona
              como puerta de entrada publica del proyecto, en lugar de seguir como
              una vista temporal del MVP.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href={session?.user ? "/panel" : "/auth/register"}
                className="rounded-full bg-stone-900 px-6 py-3 text-center text-sm font-medium text-white transition hover:bg-stone-700"
              >
                {session?.user ? "Continuar en mi cuenta" : "Empieza ahora"}
              </Link>
              <Link
                href="/auth/login"
                className="rounded-full border border-stone-300 bg-white px-6 py-3 text-center text-sm font-medium text-stone-700 transition hover:bg-stone-50"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>

          <div className="grid gap-5">
            <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.2em] text-stone-500">
                Estado de sesion
              </p>
              <div className="mt-4 space-y-3 text-sm leading-7 text-stone-700">
                <p>
                  <strong>Sesion:</strong>{" "}
                  {session?.user
                    ? `activa para ${session.user.name ?? session.user.email}`
                    : "sin iniciar sesion"}
                </p>
                <p>
                  <strong>Rol actual:</strong> {session?.user?.role ?? "Publico"}
                </p>
                <p>
                  <strong>Correo verificado:</strong>{" "}
                  {session?.user
                    ? session.user.emailVerified
                      ? "Si"
                      : "No"
                    : "No aplica"}
                </p>
              </div>
            </section>

            <section className="rounded-[1.8rem] border border-stone-200 bg-stone-900 p-6 text-white shadow-sm">
              <p className="text-sm uppercase tracking-[0.2em] text-stone-300">
                Lo que sigue
              </p>
              <div className="mt-4 space-y-4 text-sm leading-7 text-stone-300">
                <p>
                  La siguiente capa del MVP separa paneles por rol y protege el
                  acceso segun `admin`, `editor` y `customer`.
                </p>
                <p>
                  Tambien dejaremos la navegacion preparada para crecer hacia
                  catalogo, carrito y cierre por WhatsApp.
                </p>
              </div>
            </section>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <article className="rounded-[1.7rem] border border-stone-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold">Registro flexible</h3>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Los usuarios pueden registrarse manualmente o con Google y decidir si
              quieren verificar su correo desde el inicio.
            </p>
          </article>
          <article className="rounded-[1.7rem] border border-stone-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold">Recuperacion real</h3>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              El flujo de recuperacion ya usa Gmail SMTP con enlaces temporales y
              cambio de contrasena por token.
            </p>
          </article>
          <article className="rounded-[1.7rem] border border-stone-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold">Roles listos</h3>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              La sesion ya arrastra el rol del usuario, lo que nos permite dividir
              paneles y protecciones a partir de esta fase.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
