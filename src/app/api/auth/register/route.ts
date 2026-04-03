import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/auth-schemas";
import { createPlainToken, hashToken } from "@/lib/tokens";
import { buildVerificationEmail } from "@/lib/email-templates";
import { sendMail } from "@/lib/mailer";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedBody = registerSchema.safeParse(body);

    if (!parsedBody.success) {
      const firstIssue = parsedBody.error.issues[0];

      return NextResponse.json(
        {
          error: firstIssue?.message ?? "Datos invalidos para el registro.",
        },
        { status: 400 },
      );
    }

    const { fullName, email, password, sendVerificationNow } = parsedBody.data;

    const existingUser = await prisma.users.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error:
            "Ya existe una cuenta con este correo. Si entraste con Google, usa ese acceso o recupera tu contrasena mas adelante.",
        },
        { status: 409 },
      );
    }

    const customerRole = await prisma.roles.findFirst({
      where: {
        name: "customer",
        is_active: true,
      },
    });

    if (!customerRole) {
      return NextResponse.json(
        {
          error: "No se encontro el rol customer activo en la base de datos.",
        },
        { status: 500 },
      );
    }

    const passwordHash = await hash(password, 12);

    const createdUser = await prisma.users.create({
      data: {
        role_id: customerRole.id,
        full_name: fullName,
        email,
        password_hash: passwordHash,
        is_active: true,
      },
      include: {
        roles: true,
      },
    });

    if (sendVerificationNow) {
      const plainToken = createPlainToken();

      await prisma.email_verification_tokens.create({
        data: {
          user_id: createdUser.id,
          token_hash: hashToken(plainToken),
          expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24),
        },
      });

      const emailContent = buildVerificationEmail({
        fullName: createdUser.full_name,
        token: plainToken,
      });

      await sendMail({
        to: createdUser.email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html,
      });
    }

    return NextResponse.json(
      {
        message: "Cuenta creada correctamente.",
        user: {
          id: createdUser.id,
          email: createdUser.email,
          name: createdUser.full_name,
          role: createdUser.roles.name,
        },
        verificationRequested: sendVerificationNow,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      {
        error: "No fue posible crear la cuenta en este momento.",
      },
      { status: 500 },
    );
  }
}
