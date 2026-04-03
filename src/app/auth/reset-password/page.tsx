import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/tokens";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

type ResetPasswordPageProps = {
  searchParams?: Promise<{
    token?: string;
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const resolvedSearchParams = await searchParams;
  const token = resolvedSearchParams?.token ?? "";
  let tokenValid = false;

  if (token) {
    const resetToken = await prisma.password_reset_tokens.findUnique({
      where: {
        token_hash: hashToken(token),
      },
    });

    tokenValid = Boolean(
      resetToken &&
        !resetToken.consumed_at &&
        resetToken.expires_at >= new Date(),
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-6 py-16">
      <div className="grid w-full max-w-5xl gap-8 rounded-[2rem] border border-stone-200 bg-white p-8 shadow-sm md:grid-cols-[1.1fr_0.9fr] md:p-10">
        <section className="rounded-[1.5rem] bg-stone-50 p-8 text-stone-900">
          <p className="text-sm uppercase tracking-[0.2em] text-stone-500">
            Nueva contrasena
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight">
            Restablece tu acceso de forma segura.
          </h1>
          <div className="mt-8 space-y-4 text-sm leading-7 text-stone-700">
            <p>
              Este enlace funciona una sola vez. Si ya vencio, puedes solicitar otro
              desde la pantalla de recuperacion.
            </p>
          </div>
        </section>

        <section className="flex flex-col justify-center rounded-[1.5rem] border border-stone-200 p-8">
          <div className="mb-8 space-y-2">
            <h2 className="text-2xl font-semibold text-stone-900">
              Cambiar contrasena
            </h2>
            <p className="text-sm leading-6 text-stone-600">
              Define una nueva contrasena para volver a entrar a tu cuenta.
            </p>
          </div>

          <ResetPasswordForm token={token} tokenValid={tokenValid} />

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
