"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../_components/icons";

const inputClass =
  "h-12 w-full rounded-lg border border-unn-950/15 bg-unn-950/[0.03] pl-11 text-[0.9375rem] text-unn-950 placeholder:text-unn-950/35 transition-colors focus:border-unn-600 focus:bg-white focus:outline-none focus:ring-3 focus:ring-unn-600/15";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const remember = data.get("remember") === "on";

    if (!email || !password) {
      setError("Enter your staff email address and password.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "Sign-in failed. Try again.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Sign-in failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-7 space-y-5">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-unn-950/85">
          Staff email
        </label>
        <div className="relative mt-2">
          <Icon
            name="mail"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-unn-950/35"
          />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="name@unn.edu.ng"
            aria-invalid={Boolean(error)}
            className={`${inputClass} pr-4`}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="block text-sm font-medium text-unn-950/85">
            Password
          </label>
          <a
            href="mailto:recruitment@unn.edu.ng?subject=Admin%20password%20reset"
            className="text-xs font-medium text-unn-600 underline-offset-4 hover:underline"
          >
            Forgot password?
          </a>
        </div>
        <div className="relative mt-2">
          <Icon
            name="lock"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-unn-950/35"
          />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(error)}
            aria-describedby={capsLock ? "caps-warning" : undefined}
            onKeyUp={(event) => setCapsLock(event.getModifierState("CapsLock"))}
            onBlur={() => setCapsLock(false)}
            className={`${inputClass} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-unn-950/45 transition-colors hover:bg-unn-950/5 hover:text-unn-950"
          >
            <Icon name={showPassword ? "eyeOff" : "eye"} className="size-4.5" />
          </button>
        </div>
        {capsLock && (
          <p id="caps-warning" className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-700">
            <Icon name="alert" className="size-3.5" />
            Caps Lock is on
          </p>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-unn-950/70">
        <input type="checkbox" name="remember" className="size-4 rounded accent-unn-600" />
        Keep me signed in on this device
      </label>

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-unn-600 font-semibold text-white transition-colors hover:bg-unn-700 disabled:cursor-wait disabled:opacity-70"
      >
        {submitting ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Signing in…
          </>
        ) : (
          <>
            Sign in
            <Icon name="arrowRight" className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}
