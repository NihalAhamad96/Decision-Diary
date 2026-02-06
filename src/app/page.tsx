"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, BarChart3, RefreshCw, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const page = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 14, filter: "blur(10px)" as any },
  show: { opacity: 1, y: 0, filter: "blur(0px)" as any, transition: { duration: 0.55, ease: "easeOut" } },
};

const hoverCard = {
  rest: { y: 0, scale: 1 },
  hover: { y: -6, scale: 1.01, transition: { type: "spring", stiffness: 240, damping: 18 } },
};

export default function LandingPage() {
  const features = [
    {
      icon: BookOpen,
      title: "Log decisions",
      description: "Capture options, pros & cons, confidence, mood, and follow-up date.",
    },
    {
      icon: RefreshCw,
      title: "Review outcomes",
      description: "When follow-up is due, record what happened and what you learned.",
    },
    {
      icon: BarChart3,
      title: "See patterns",
      description: "Insights by mood, category, and confidence vs. outcome correlation.",
    },
  ];

  return (
    <motion.div
      variants={page}
      initial="hidden"
      animate="show"
      className="relative min-h-screen overflow-hidden noise-bg gradient-bg"
    >
      {/* Background glows */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl floaty" />
        <div className="absolute top-24 -right-24 h-96 w-96 rounded-full bg-fuchsia-500/15 blur-3xl floaty" style={{ animationDelay: "1.2s" }} />
        <div className="absolute bottom-[-140px] left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-cyan-500/12 blur-3xl floaty" style={{ animationDelay: "2.1s" }} />
      </div>

      {/* Subtle grid overlay */}
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.22] dark:opacity-[0.14] grid-bg" />

      <div className="relative z-10 container mx-auto px-4 py-14 md:py-16">
        {/* NAV */}
        <motion.nav variants={item} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border bg-background/60 backdrop-blur-xl">
              <Sparkles className="h-4 w-4 text-primary" />
            </span>
            <span className="text-xl font-bold tracking-tight">ThinkTrace</span>
          </div>

          <div className="flex gap-2 sm:gap-3">
            <Button variant="ghost" asChild className="focus-ring">
              <Link href="/auth/login">Log in</Link>
            </Button>
            <Button asChild variant="gradient" glow="color" className="focus-ring">
              <Link href="/auth/register" className="inline-flex items-center gap-2">
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </motion.nav>

        {/* HERO */}
        <motion.section variants={item} className="mx-auto mt-16 md:mt-20 max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-4 py-2 text-xs text-muted-foreground backdrop-blur-xl"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            Decision diary + outcome review + insights
          </motion.div>

          <h1 className="mt-6 text-4xl md:text-6xl font-bold tracking-tight">
            Your decisions,{" "}
            <span className="gradient-text">tracked & reviewed</span>
          </h1>

          <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
            Log what you decide, capture outcomes later, and discover how confidence, mood, and context shape your results.
          </p>

          {/* CTA */}
          <motion.div
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.55 }}
          >
            <Button size="lg" variant="gradient" glow="color" asChild className="px-8 focus-ring">
              <Link href="/auth/register" className="inline-flex items-center gap-2">
                Start your decision diary <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <Button size="lg" variant="outline" asChild className="px-8 bg-background/50 backdrop-blur-xl focus-ring">
              <Link href="/auth/login">I already have an account</Link>
            </Button>
          </motion.div>

          {/* Shine divider */}
          <div className="mx-auto mt-12 h-px w-full max-w-2xl bg-gradient-to-r from-transparent via-border to-transparent" />
        </motion.section>

        {/* FEATURES */}
        <motion.section variants={item} className="mx-auto mt-12 md:mt-14 max-w-5xl">
          <div className="grid gap-5 md:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                variants={item}
                custom={i}
                initial="hidden"
                animate="show"
              >
                <motion.div initial="rest" whileHover="hover" animate="rest" variants={hoverCard}>
                  <Card className={cn("glass-card glow-border hover-lift border-border/50 h-full")}>
                    <CardHeader className="space-y-3">
                      <motion.div
                        className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border bg-background/60 backdrop-blur-xl"
                        initial={{ rotate: -6, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        transition={{ delay: 0.12 + i * 0.08, duration: 0.45 }}
                      >
                        <f.icon className="h-6 w-6 text-primary" />
                      </motion.div>

                      <CardTitle className="text-lg">{f.title}</CardTitle>
                      <CardDescription className="leading-relaxed">{f.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* FOOTER */}
        <motion.footer variants={item} className="mt-20 text-center text-sm text-muted-foreground">
          ThinkTrace — Decision Diary. Track, review, improve.
        </motion.footer>
      </div>
    </motion.div>
  );
}
