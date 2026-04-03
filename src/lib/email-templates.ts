import { createResetPasswordLink, createVerificationLink } from "@/lib/email-links";

export function buildVerificationEmail(params: {
  fullName: string;
  token: string;
}) {
  const verificationLink = createVerificationLink(params.token);

  return {
    subject: "Verifica tu correo en Trazaje Web",
    text: `Hola ${params.fullName}, verifica tu correo aqui: ${verificationLink}`,
    html: `
      <div style="font-family: Segoe UI, Arial, sans-serif; color: #1c1917; line-height: 1.6;">
        <h2 style="margin-bottom: 12px;">Verifica tu correo</h2>
        <p>Hola ${params.fullName},</p>
        <p>Ya creamos tu cuenta en Trazaje Web. Si quieres dejar tu correo verificado desde ahora, haz clic en el siguiente boton:</p>
        <p style="margin: 24px 0;">
          <a href="${verificationLink}" style="background: #1c1917; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 9999px; display: inline-block;">
            Verificar correo
          </a>
        </p>
        <p>Si no solicitaste este proceso, puedes ignorar este correo.</p>
      </div>
    `,
  };
}

export function buildResetPasswordEmail(params: {
  fullName: string;
  token: string;
}) {
  const resetLink = createResetPasswordLink(params.token);

  return {
    subject: "Restablece tu contrasena en Trazaje Web",
    text: `Hola ${params.fullName}, restablece tu contrasena aqui: ${resetLink}`,
    html: `
      <div style="font-family: Segoe UI, Arial, sans-serif; color: #1c1917; line-height: 1.6;">
        <h2 style="margin-bottom: 12px;">Restablecer contrasena</h2>
        <p>Hola ${params.fullName},</p>
        <p>Recibimos una solicitud para cambiar tu contrasena. Si fuiste tu, usa este enlace:</p>
        <p style="margin: 24px 0;">
          <a href="${resetLink}" style="background: #1c1917; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 9999px; display: inline-block;">
            Cambiar contrasena
          </a>
        </p>
        <p>Si no solicitaste este cambio, puedes ignorar este correo.</p>
      </div>
    `,
  };
}
