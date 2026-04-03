"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

type LoginFormProps = {
  callbackUrl?: string;
  authError?: string;
  googleEnabled?: boolean;
  successMessage?: string;
};

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21.805 12.23c0-.79-.064-1.37-.2-1.972H12.24v3.714h5.498c-.111.923-.71 2.314-2.042 3.248l-.019.124 3.03 2.301.21.021c1.925-1.74 3.038-4.301 3.038-7.436Z"
        fill="#4285F4"
      />
      <path
        d="M12.24 21.75c2.694 0 4.957-.872 6.609-2.376l-3.221-2.446c-.863.59-2.022 1.004-3.388 1.004-2.64 0-4.885-1.704-5.685-4.059l-.119.01-3.15 2.39-.041.112c1.643 3.181 5.01 5.365 8.995 5.365Z"
        fill="#34A853"
      />
      <path
        d="M6.555 13.873a5.766 5.766 0 0 1-.336-1.873c0-.652.127-1.284.327-1.873l-.006-.126-3.19-2.428-.104.048A9.66 9.66 0 0 0 2.167 12c0 1.566.382 3.048 1.06 4.379l3.328-2.506Z"
        fill="#FBBC05"
      />
      <path
        d="M12.24 6.068c1.72 0 2.876.724 3.539 1.331l2.585-2.446C17.188 3.9 14.935 2.25 12.24 2.25c-3.985 0-7.352 2.184-8.994 5.365l3.3 2.506c.809-2.355 3.054-4.053 5.694-4.053Z"
        fill="#EB4335"
      />
    </svg>
  );
}

export function LoginForm({
  callbackUrl = "/panel",
  authError,
  googleEnabled = false,
  successMessage,
}: LoginFormProps) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    const response = await signIn("credentials", {
      email,
      password,
      callbackUrl,
      redirect: false,
    });

    setIsSubmitting(false);

    if (response?.error) {
      setErrorMessage("Correo o contrasena invalidos.");
      return;
    }

    router.push(response?.url ?? callbackUrl);
    router.refresh();
  }

  async function handleGoogleSignIn() {
    setIsGoogleSubmitting(true);
    setErrorMessage(null);

    await signIn("google", {
      callbackUrl,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={!googleEnabled || isGoogleSubmitting || isSubmitting}
        className="flex items-center justify-center gap-3 rounded-full border border-stone-300 px-5 py-3 text-sm font-medium text-stone-800 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:border-stone-200 disabled:text-stone-400"
      >
        <GoogleIcon />
        {googleEnabled
          ? isGoogleSubmitting
            ? "Redirigiendo a Google..."
            : "Continuar con Google"
          : "Google pendiente de configurar"}
      </button>

      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-stone-400">
        <span className="h-px flex-1 bg-stone-200" />
        <span>o</span>
        <span className="h-px flex-1 bg-stone-200" />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium text-stone-700">
          Correo electronico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500"
          placeholder="tu-correo@ejemplo.com"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-medium text-stone-700">
          Contrasena
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500"
          placeholder="Minimo 6 caracteres"
          required
        />
      </div>

      {(errorMessage || authError) && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage ??
            "No fue posible iniciar sesion. Revisa tus credenciales e intenta otra vez."}
        </p>
      )}

      {successMessage && (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-400"
      >
        {isSubmitting ? "Ingresando..." : "Iniciar sesion"}
      </button>

      <Link href="/auth/forgot-password" className="text-sm text-stone-700 underline">
        Olvide mi contrasena
      </Link>
    </form>
  );
}
