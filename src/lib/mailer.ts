import nodemailer from "nodemailer";

const smtpPort = Number(process.env.EMAIL_SERVER_PORT ?? "465");
const smtpSecure = smtpPort === 465;

export const mailTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  await mailTransporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
}
