"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, User2, Sparkles, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { cn } from "@/lib/utils";

const page = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 14, filter: "blur(10px)" as any },
  show: { opacity: 1, y: 0, filter: "blur(0px)" as any, transition: { duration: 0.5, ease: "easeOut" } },
};

function strengthLabel(pw: string) {
  const v = pw.trim();
  if (!v) return { label: "—", score: 0 };
  let score = 0;
  if (v.length >= 8) score++;
  if (v.length >= 12) score++;
  if (/[A-Z]/.test(v)) score++;
  if (/[0-9]/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  const label =
    score <= 1 ? "Weak" : score === 2 ? "Okay" : score === 3 ? "Good" : score === 4 ? "Strong" : "Very strong";
  return { label, score };
}

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "", name: "" },
  });

  const password = watch("password") ?? "";
  const pw = strengthLabel(password);

  async function onSubmit(data: RegisterInput) {
    setError(null);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg = json.error;
      const text =
        Array.isArray(msg) ? msg.flat().join(" ") : typeof msg === "string" ? msg : "Registration failed";
      setError(text);
      return;
    }

    router.push("/app");
    router.refresh();
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-background" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_15%_10%,rgba(99,102,241,0.20),transparent_55%),radial-gradient(900px_circle_at_85%_20%,rgba(217,70,239,0.16),transparent_55%),radial-gradient(900px_circle_at_45%_95%,rgba(34,211,238,0.14),transparent_55%)]" />

        <motion.div
          aria-hidden
          className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
          animate={{ x: [0, 22, -10, 0], y: [0, 12, 22, 0], scale: [1, 1.05, 0.98, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute top-10 -right-24 h-96 w-96 rounded-full bg-fuchsia-500/15 blur-3xl"
          animate={{ x: [0, -25, 12, 0], y: [0, 18, -10, 0], scale: [1, 0.98, 1.06, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute -bottom-28 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-cyan-500/12 blur-3xl"
          animate={{ y: [0, -18, 10, 0], scale: [1, 1.06, 0.98, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:48px_48px]" />
      </div>

      <div className="flex min-h-screen items-center justify-center p-4">
        <motion.div variants={page} initial="hidden" animate="show" className="w-full max-w-md">
          <motion.div variants={item} className="mb-4 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur">
              <Sparkles className="h-4 w-4" />
              ThinkTrace • Create your account
            </div>
          </motion.div>

          <motion.div variants={item}>
            <Card className="relative overflow-hidden rounded-3xl border-border/50 bg-background/65 backdrop-blur-xl shadow-[0_30px_80px_-50px_rgba(0,0,0,0.6)]">
              {/* border glow */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -inset-[2px] rounded-3xl bg-[conic-gradient(from_180deg_at_50%_50%,rgba(99,102,241,0.35),rgba(217,70,239,0.25),rgba(34,211,238,0.25),rgba(99,102,241,0.35))] opacity-60 blur-xl" />
                <div className="absolute inset-0 rounded-3xl bg-[radial-gradient(700px_circle_at_20%_10%,rgba(255,255,255,0.10),transparent_55%)]" />
              </div>

              <CardHeader className="relative space-y-2 text-center">
                <CardTitle className="text-2xl tracking-tight">Create account</CardTitle>
                <CardDescription>Sign up with email and password</CardDescription>
              </CardHeader>

              <CardContent className="relative">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                        role="alert"
                      >
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Name */}
                  <div className="space-y-2">
                    <Label htmlFor="name">Name (optional)</Label>
                    <div className="relative">
                      <User2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="name"
                        placeholder="Your name"
                        className="h-11 rounded-xl pl-10"
                        {...register("name")}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        className={cn(
                          "h-11 rounded-xl pl-10",
                          errors.email && "border-destructive/60 focus-visible:ring-destructive/30"
                        )}
                        {...register("email")}
                      />
                    </div>
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPwd ? "text" : "password"}
                        placeholder="Min 8 characters"
                        className={cn(
                          "h-11 rounded-xl pl-10 pr-12",
                          errors.password && "border-destructive/60 focus-visible:ring-destructive/30"
                        )}
                        {...register("password")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd((s) => !s)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground transition hover:bg-muted/50 hover:text-foreground"
                        aria-label={showPwd ? "Hide password" : "Show password"}
                      >
                        {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}

                    {/* Strength meter */}
                    <div className="mt-2 rounded-xl border bg-muted/20 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">Password strength</p>
                        <p className="text-xs font-medium">{pw.label}</p>
                      </div>
                      <div className="mt-2 flex gap-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className={cn(
                              "h-1.5 flex-1 rounded-full bg-muted",
                              pw.score >= i && "bg-primary"
                            )}
                          />
                        ))}
                      </div>
                      <div className="mt-2 grid gap-1 text-xs text-muted-foreground">
                        <div className="inline-flex items-center gap-2">
                          <CheckCircle2 className={cn("h-3.5 w-3.5", password.length >= 8 ? "text-primary" : "opacity-40")} />
                          8+ characters
                        </div>
                        <div className="inline-flex items-center gap-2">
                          <CheckCircle2 className={cn("h-3.5 w-3.5", /[0-9]/.test(password) ? "text-primary" : "opacity-40")} />
                          Add a number
                        </div>
                        <div className="inline-flex items-center gap-2">
                          <CheckCircle2 className={cn("h-3.5 w-3.5", /[^A-Za-z0-9]/.test(password) ? "text-primary" : "opacity-40")} />
                          Add a symbol
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    className="w-full h-11 rounded-xl"
                    variant="gradient"
                    glow="color"
                    disabled={isSubmitting || !isValid}
                  >
                    {isSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white/90 animate-spin" />
                        Creating account…
                      </span>
                    ) : (
                      "Sign up"
                    )}
                  </Button>
                </form>

                <p className="text-center text-sm text-muted-foreground mt-4">
                  Already have an account?{" "}
                  <Link href="/auth/login" className="text-primary hover:underline">
                    Log in
                  </Link>
                </p>

                <p className="mt-5 text-center text-xs text-muted-foreground">
                  By creating an account, you agree to our terms & privacy policy.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
