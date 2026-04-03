import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/auth-schemas";
import { hashToken } from "@/lib/tokens";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedBody = resetPasswordSchema.safeParse(body);

    if (!parsedBody.success) {
      const firstIssue = parsedBody.error.issues[0];

      return NextResponse.json(
        {
          error:
            firstIssue?.message ??
            "Datos invalidos para restablecer la contrasena.",
        },
        { status: 400 },
      );
    }

    const tokenHash = hashToken(parsedBody.data.token);

    const resetToken = await prisma.password_reset_tokens.findUnique({
      where: {
        token_hash: tokenHash,
      },
    });

    if (
      !resetToken ||
      resetToken.consumed_at ||
      resetToken.expires_at < new Date()
    ) {
      return NextResponse.json(
        {
          error: "El enlace de recuperacion ya no es valido o ya fue usado.",
        },
        { status: 400 },
      );
    }

    const passwordHash = await hash(parsedBody.data.password, 12);

    await prisma.$transaction([
      prisma.users.update({
        where: {
          id: resetToken.user_id,
        },
        data: {
          password_hash: passwordHash,
        },
      }),
      prisma.password_reset_tokens.update({
        where: {
          id: resetToken.id,
        },
        data: {
          consumed_at: new Date(),
        },
      }),
    ]);

    return NextResponse.json({
      message: "La contrasena se actualizo correctamente.",
    });
  } catch {
    return NextResponse.json(
      {
        error: "No fue posible actualizar la contrasena en este momento.",
      },
      { status: 500 },
    );
  }
}
