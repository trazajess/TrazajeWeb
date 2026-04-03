import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/auth-schemas";
import { createPlainToken, hashToken } from "@/lib/tokens";
import { buildResetPasswordEmail } from "@/lib/email-templates";
import { sendMail } from "@/lib/mailer";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedBody = forgotPasswordSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Ingresa un correo valido.",
        },
        { status: 400 },
      );
    }

    const user = await prisma.users.findUnique({
      where: {
        email: parsedBody.data.email,
      },
    });

    if (!user || !user.is_active) {
      return NextResponse.json(
        {
          error: "No encontramos una cuenta activa asociada a este correo.",
        },
        { status: 404 },
      );
    }

    const plainToken = createPlainToken();
    let createdTokenId: string | null = null;

    try {
      const createdToken = await prisma.password_reset_tokens.create({
        data: {
          user_id: user.id,
          token_hash: hashToken(plainToken),
          expires_at: new Date(Date.now() + 1000 * 60 * 60),
        },
      });

      createdTokenId = createdToken.id;

      const emailContent = buildResetPasswordEmail({
        fullName: user.full_name,
        token: plainToken,
      });

      await sendMail({
        to: user.email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html,
      });
    } catch {
      if (createdTokenId) {
        await prisma.password_reset_tokens.delete({
          where: {
            id: createdTokenId,
          },
        });
      }

      return NextResponse.json(
        {
          error:
            "Encontramos la cuenta, pero no fue posible enviar el correo de recuperacion. Intenta de nuevo en unos minutos.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      message:
        "Encontramos la cuenta y enviamos correctamente el correo de recuperacion.",
    });
  } catch {
    return NextResponse.json(
      {
        error: "No fue posible procesar la solicitud en este momento.",
      },
      { status: 500 },
    );
  }
}
