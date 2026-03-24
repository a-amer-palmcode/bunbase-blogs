import { useAuth } from "@bunbase/react-sdk";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/";
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const { login, clearError, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearError();
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-4 rounded-2xl border border-border-subtle bg-surface-2 p-6 shadow-xl shadow-black/20">
      <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
      <p className="text-sm text-foreground/70">Sign in to write posts, like content, and join discussions.</p>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <Input id="email" label="Email" aria-label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input
          id="password"
          label="Password"
          aria-label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button aria-label="Login" type="submit" loading={submitting}>
          Login
        </Button>
        {error ? (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error.message}
          </p>
        ) : null}
      </form>
      <Link
        to="/register"
        aria-label="Go to register"
        className="inline-block text-sm text-foreground/75 transition-colors hover:text-foreground"
      >
        New here? Create an account
      </Link>
    </section>
  );
}
