"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

type RegisterFormState = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  sendVerificationNow: boolean;
};

const initialState: RegisterFormState = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  sendVerificationNow: false,
};

export function RegisterForm() {
  const router = useRouter();
  const [formState, setFormState] = useState<RegisterFormState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function updateField<K extends keyof RegisterFormState>(
    field: K,
    value: RegisterFormState[K],
  ) {
    setFormState((currentState) => ({
      ...currentState,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formState),
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setIsSubmitting(false);
      setErrorMessage(
        payload.error ?? "No fue posible crear tu cuenta en este momento.",
      );
      return;
    }

    const loginResponse = await signIn("credentials", {
      email: formState.email,
      password: formState.password,
      callbackUrl: "/panel",
      redirect: false,
    });

    setIsSubmitting(false);

    if (loginResponse?.error) {
      router.push("/auth/login");
      router.refresh();
      return;
    }

    router.push(loginResponse?.url ?? "/panel");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="fullName" className="text-sm font-medium text-stone-700">
          Nombre completo
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          value={formState.fullName}
          onChange={(event) => updateField("fullName", event.target.value)}
          className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500"
          placeholder="Tu nombre y apellido"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="registerEmail" className="text-sm font-medium text-stone-700">
          Correo electronico
        </label>
        <input
          id="registerEmail"
          name="email"
          type="email"
          autoComplete="email"
          value={formState.email}
          onChange={(event) => updateField("email", event.target.value)}
          className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500"
          placeholder="tu-correo@ejemplo.com"
          required
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="registerPassword" className="text-sm font-medium text-stone-700">
            Contrasena
          </label>
          <input
            id="registerPassword"
            name="password"
            type="password"
            autoComplete="new-password"
            value={formState.password}
            onChange={(event) => updateField("password", event.target.value)}
            className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500"
            placeholder="Minimo 8 caracteres"
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="confirmPassword"
            className="text-sm font-medium text-stone-700"
          >
            Confirmar contrasena
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={formState.confirmPassword}
            onChange={(event) =>
              updateField("confirmPassword", event.target.value)
            }
            className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500"
            placeholder="Repite la contrasena"
            required
          />
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-4 text-sm text-stone-700">
        <input
          type="checkbox"
          checked={formState.sendVerificationNow}
          onChange={(event) =>
            updateField("sendVerificationNow", event.target.checked)
          }
          className="mt-1 h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-500"
        />
        <span className="leading-6">
          Quiero verificar mi correo de una vez. Es opcional para crear la cuenta,
          pero mas adelante sera obligatorio para anadir productos al carrito.
        </span>
      </label>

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
        {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
      </button>

      <p className="text-sm text-stone-600">
        Si ya tienes cuenta,{" "}
        <Link href="/auth/login" className="font-medium text-stone-900 underline">
          inicia sesion aqui
        </Link>
        .
      </p>
    </form>
  );
}
