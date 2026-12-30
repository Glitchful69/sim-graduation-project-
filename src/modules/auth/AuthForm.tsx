"use client";
// OWNER: P1. Shared login/register form.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Card, Input, Spinner } from "@/components/ui";
import { isLive } from "@/lib/data-mode";
import { useSession } from "./useSession";

function friendlyAuthError(raw: string, mode: "login" | "register"): string {
  const msg = raw.toLowerCase();
  if (msg.includes("invalid login credentials")) {
    return "Incorrect email or password.";
  }
  if (msg.includes("email not confirmed")) {
    return "Please confirm your email address before logging in.";
  }
  if (msg.includes("already registered") || msg.includes("already exists")) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (msg.includes("password") && (msg.includes("at least") || msg.includes("weak") || msg.includes("short"))) {
    return "Password must be at least 6 characters.";
  }
  if (msg.includes("invalid email") || msg.includes("unable to validate email")) {
    return "Please enter a valid email address.";
  }
  if (msg.includes("rate limit") || msg.includes("too many requests") || msg.includes("for security purposes")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network")) {
    return "Unable to reach the server. Check your connection and try again.";
  }
  return mode === "login"
    ? "Could not log in. Please check your email and password and try again."
    : "Could not create your account. Please try again.";
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const { signIn, signUp, demoLogin } = useSession();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();
    if (mode === "register" && !trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    setBusy(true);
    try {
      const err =
        mode === "login"
          ? await signIn(trimmedEmail, password)
          : await signUp(trimmedName, trimmedEmail, password);
      if (err) {
        setError(friendlyAuthError(err, mode));
        return;
      }
      router.push(mode === "login" ? "/dashboard" : "/profile");
    } catch {
      setError(friendlyAuthError("network", mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md space-y-4">
        <h1 className="text-xl font-bold text-slate-900">{mode === "login" ? "Log in to SIMS" : "Create your SIMS account"}</h1>

        {!isLive && (
          <div className="space-y-2 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-900">
            <p>Demo mode: no real accounts. Use the demo student to explore with sample data.</p>
            <Button
              type="button"
              disabled={busy}
              onClick={() => {
                demoLogin();
                router.push("/dashboard");
              }}
              className="w-full"
            >
              Continue as demo student
            </Button>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3">
          {mode === "register" && (
            <Input
              label="Full name"
              name="full_name"
              value={fullName}
              disabled={busy}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          )}
          <Input
            label="Email"
            name="email"
            type="email"
            value={email}
            disabled={busy}
            onChange={(e) => setEmail(e.target.value)}
            required={isLive}
          />
          <Input
            label="Password"
            name="password"
            type="password"
            minLength={6}
            value={password}
            disabled={busy}
            onChange={(e) => setPassword(e.target.value)}
            required={isLive}
          />
          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="w-full" variant={isLive ? "primary" : "secondary"}>
            {busy && <Spinner className="h-4 w-4 border-current/30 border-t-current" />}
            {busy
              ? mode === "login"
                ? "Logging in..."
                : "Creating account..."
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-600">
          {mode === "login" ? (
            <>
              No account? <Link href="/register" className="font-medium text-indigo-600">Register</Link>
            </>
          ) : (
            <>
              Already registered? <Link href="/login" className="font-medium text-indigo-600">Log in</Link>
            </>
          )}
        </p>
      </Card>
    </main>
  );
}
