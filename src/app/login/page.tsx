"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="max-w-sm mx-auto w-full px-5 py-16">
      <h1 className="text-lg font-medium mb-6">Log in to LiveScore</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="text-sm px-3 py-2 rounded-lg border"
          style={{ borderColor: "var(--border-color)", background: "var(--bg-surface)" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="text-sm px-3 py-2 rounded-lg border"
          style={{ borderColor: "var(--border-color)", background: "var(--bg-surface)" }}
        />

        {error && (
          <p className="text-xs" style={{ color: "var(--live-color)" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="text-sm px-3 py-2 rounded-lg mt-2"
          style={{ background: "var(--active-pill-bg)", color: "var(--active-pill-text)" }}
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="text-sm mt-4" style={{ color: "var(--text-muted)" }}>
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="underline">
          Sign up
        </Link>
      </p>
    </main>
  );
}