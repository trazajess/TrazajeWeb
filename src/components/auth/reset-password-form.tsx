"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type ResetPasswordFormProps = {
  token: string;
  tokenValid: boolean;
};

export function ResetPasswordForm({
  token,
  tokenValid,
}: ResetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setMessage(null);

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        password,
        confirmPassword,
      }),
    });

    const payload = (await response.json()) as { error?: string; message?: string };

    setIsSubmitting(false);

    if (!response.ok) {
      setErrorMessage(
        payload.error ?? "No fue posible cambiar la contrasena.",
      );
      return;
    }

    setMessage(payload.message ?? "La contrasena se cambio correctamente.");
    window.setTimeout(() => {
      router.push("/auth/login?reset=success");
      router.refresh();
    }, 1200);
  }

  if (!tokenValid) {
    return (
      <div className="space-y-5">
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          El enlace ya no es valido, vencio o ya fue usado.
        </p>
        <Link href="/auth/forgot-password" className="text-sm text-stone-700 underline">
          Solicitar un nuevo enlace
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="newPassword" className="text-sm font-medium text-stone-700">
            Nueva contrasena
          </label>
          <input
            id="newPassword"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500"
            placeholder="Minimo 8 caracteres"
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="confirmNewPassword"
            className="text-sm font-medium text-stone-700"
          >
            Confirmar contrasena
          </label>
          <input
            id="confirmNewPassword"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500"
            placeholder="Repite la nueva contrasena"
            required
          />
        </div>
      </div>

      {message && (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </p>
      )}

      {errorMessage && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-400"
      >
        {isSubmitting ? "Actualizando..." : "Guardar nueva contrasena"}
      </button>

      {message && (
        <Link href="/auth/login" className="text-sm text-stone-700 underline">
          Ir al login
        </Link>
      )}
    </form>
  );
}
