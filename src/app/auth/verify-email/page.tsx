import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/tokens";

type VerifyEmailPageProps = {
  searchParams?: Promise<{
    token?: string;
  }>;
};

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const resolvedSearchParams = await searchParams;
  const token = resolvedSearchParams?.token ?? "";

  let title = "Enlace no valido";
  let description =
    "No encontramos un token de verificacion valido para completar este proceso.";
  let success = false;

  if (token) {
    const verificationToken = await prisma.email_verification_tokens.findUnique({
      where: {
        token_hash: hashToken(token),
      },
    });

    if (
      verificationToken &&
      !verificationToken.consumed_at &&
      verificationToken.expires_at >= new Date()
    ) {
      await prisma.$transaction([
        prisma.users.update({
          where: {
            id: verificationToken.user_id,
          },
          data: {
            email_verified_at: new Date(),
          },
        }),
        prisma.email_verification_tokens.update({
          where: {
            id: verificationToken.id,
          },
          data: {
            consumed_at: new Date(),
          },
        }),
      ]);

      title = "Correo verificado correctamente";
      description =
        "Tu cuenta ya quedo marcada como verificada. Mas adelante esto te permitira usar acciones protegidas como anadir productos al carrito.";
      success = true;
    } else {
      title = "Este enlace ya no esta disponible";
      description =
        "El enlace vencio o ya fue usado antes. Si lo necesitas, luego podremos reenviar otra verificacion.";
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-6 py-16">
      <div className="w-full max-w-2xl rounded-[2rem] border border-stone-200 bg-white p-10 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-stone-500">
          Verificacion de correo
        </p>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-stone-900">
          {title}
        </h1>
        <p className="mt-6 text-base leading-8 text-stone-700">{description}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href={success ? "/panel" : "/auth/login"}
            className="rounded-full bg-stone-900 px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-stone-700"
          >
            {success ? "Ir al panel" : "Ir al login"}
          </Link>
          <Link
            href="/"
            className="rounded-full border border-stone-300 px-5 py-3 text-center text-sm font-medium text-stone-700 transition hover:bg-stone-50"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
