"use client";
// OWNER: P1. Shared login/register form.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Card, Input } from "@/components/ui";
import { isLive } from "@/lib/data-mode";
import { useSession } from "./useSession";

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
    setBusy(true);
    setError(null);
    const err = mode === "login" ? await signIn(email, password) : await signUp(fullName, email, password);
    setBusy(false);
    if (err) return setError(err);
    router.push(mode === "login" ? "/dashboard" : "/profile");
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
            <Input label="Full name" name="full_name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          )}
          <Input label="Email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required={isLive} />
          <Input
            label="Password"
            name="password"
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={isLive}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full" variant={isLive ? "primary" : "secondary"}>
            {mode === "login" ? "Log in" : "Create account"}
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
