"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
      <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export function AuthForm({ mode, google }: { mode: "sign-in" | "sign-up"; google: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const up = mode === "sign-up";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email")).trim();
    const password = String(fd.get("password"));
    const res = up
      ? await authClient.signUp.email({ name: String(fd.get("name")).trim(), email, password })
      : await authClient.signIn.email({ email, password });
    if (res.error) {
      setError(res.error.message || (up ? "Could not create your account." : "Incorrect email or password."));
      setBusy(false);
      return;
    }
    router.push("/account");
    router.refresh();
  }

  async function withGoogle() {
    setError(null);
    const res = await authClient.signIn.social({ provider: "google", callbackURL: "/account" });
    if (res?.error) setError(res.error.message || "Google sign-in is unavailable.");
  }

  return (
    <div className="panel mx-auto w-full max-w-md p-6 sm:p-8">
      <h1 className="t-h2 text-odaa-900">{up ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-sm text-muted">
        {up
          ? "For graduates of ODA Special Boarding School. The alumni committee reviews every account."
          : "Sign in to manage your profile and visibility."}
      </p>

      {google && (
        <>
          <button type="button" onClick={withGoogle} className="btn btn-secondary mt-6 w-full">
            <GoogleMark /> Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}

      <form onSubmit={onSubmit} className={`grid gap-4 ${google ? "" : "mt-6"}`}>
        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm font-semibold text-oro-red">{error}</p>}
        {up && (
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" name="name" required autoComplete="name" className="field" />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={up ? 8 : undefined}
            autoComplete={up ? "new-password" : "current-password"} className="field" />
          {up && <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>}
        </div>
        <button className="btn btn-primary mt-1" disabled={busy}>{busy ? "Please wait…" : up ? "Create account" : "Sign in"}</button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {up ? "Already have an account? " : "New here? "}
        <Link href={up ? "/sign-in" : "/sign-up"} className="font-bold text-odaa-800 underline underline-offset-4">
          {up ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
