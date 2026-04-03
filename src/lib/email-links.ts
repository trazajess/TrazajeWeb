function getBaseUrl() {
  return process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000";
}

export function createVerificationLink(token: string) {
  return `${getBaseUrl()}/auth/verify-email?token=${encodeURIComponent(token)}`;
}

export function createResetPasswordLink(token: string) {
  return `${getBaseUrl()}/auth/reset-password?token=${encodeURIComponent(token)}`;
}
