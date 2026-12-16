import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Layout } from "@/components/store/Layout";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ next: z.literal("checkout").optional() }),
  head: () => ({
    meta: [
      { title: "Sign In — MAY & CO." },
      {
        name: "description",
        content: "Sign in to your MAY & CO. customer account or access the studio dashboard.",
      },
      { property: "og:title", content: "Sign In — MAY & CO." },
      { property: "og:description", content: "Sign in to your MAY & CO. customer account or studio dashboard." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { next } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (next !== "checkout") return;
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (active && !error && data.user) {
        void navigate({ to: "/checkout", replace: true });
      }
    }).catch(() => {
      // The form remains available if the account service is temporarily unreachable.
    });
    return () => {
      active = false;
    };
  }, [navigate, next]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: next === "checkout" ? "/checkout" : "/admin", replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              next === "checkout"
                ? `${window.location.origin}/auth?next=checkout`
                : `${window.location.origin}/admin`,
          },
        });
        if (error) throw error;
        if (next === "checkout" && data.session) {
          await navigate({ to: "/checkout", replace: true });
        } else {
          toast.success(
            next === "checkout"
              ? "Account created. Confirm your email, then sign in to continue checkout."
              : "Account created. Ask an existing admin to grant access.",
          );
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-md px-4 py-24 sm:px-6">
        <p className="eyebrow text-muted-foreground">
          {next === "checkout" ? "MAY & CO. customer account" : "Studio access"}
        </p>
        <h1 className="mt-3 font-display text-4xl">
          {mode === "signin" ? "Sign in" : "Create account"}
        </h1>
        {next === "checkout" && (
          <p className="mt-3 text-sm text-muted-foreground">
            Sign in or create an account to complete your order.
          </p>
        )}
        <form onSubmit={submit} className="mt-8 grid gap-5">
          <div>
            <Label htmlFor="email" className="eyebrow text-muted-foreground">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 rounded-none"
            />
          </div>
          <div>
            <Label htmlFor="password" className="eyebrow text-muted-foreground">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 rounded-none"
            />
          </div>
          <Button type="submit" disabled={busy} className="rounded-none py-6">
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === "signin" ? "Sign in" : "Create account"}
          </Button>
        </form>
        <button
          className="eyebrow mt-6 border-b border-foreground pb-1"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        >
          {mode === "signin" ? "Need an account?" : "Have an account? Sign in"}
        </button>
      </div>
    </Layout>
  );
}
