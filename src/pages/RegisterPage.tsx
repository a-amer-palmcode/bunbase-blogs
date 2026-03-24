import { useAuth } from "@bunbase/react-sdk";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, clearError, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearError();
    setSubmitting(true);
    try {
      await register(email, password);
      navigate("/login");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-4 rounded-2xl border border-border-subtle bg-surface-2 p-6 shadow-xl shadow-black/20">
      <h1 className="text-3xl font-bold tracking-tight">Create account</h1>
      <p className="text-sm text-foreground/70">Start publishing posts and engaging with the community.</p>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <Input
          id="email"
          label="Email"
          aria-label="Register email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          id="password"
          label="Password"
          aria-label="Register password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button aria-label="Create account" type="submit" loading={submitting}>
          Create Account
        </Button>
        {error ? (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error.message}
          </p>
        ) : null}
      </form>
      <Link
        to="/login"
        aria-label="Go to login"
        className="inline-block text-sm text-foreground/80 transition-colors hover:text-foreground"
      >
        Already have an account? Login
      </Link>
    </section>
  );
}
