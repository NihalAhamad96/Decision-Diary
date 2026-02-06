"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, BarChart3, RefreshCw } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden noise-bg gradient-bg">
      <div className="relative z-10 container mx-auto px-4 py-16">
        <nav className="flex justify-between items-center mb-20">
          <span className="text-xl font-bold tracking-tight">ThinkTrace</span>
          <div className="flex gap-3">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/register">Get started</Link>
            </Button>
          </div>
        </nav>

        <motion.section
          className="text-center max-w-3xl mx-auto mb-24"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Your decisions,{" "}
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">tracked & reviewed</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-10">
            Log what you decide, capture outcomes later, and discover how confidence, mood, and context shape your results.
          </p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <Button size="lg" className="text-base px-8" asChild>
              <Link href="/auth/register">Start your decision diary</Link>
            </Button>
          </motion.div>
        </motion.section>

        <motion.section
          className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {[
            {
              icon: BookOpen,
              title: "Log decisions",
              description: "Capture options, pros & cons, confidence, mood, and when to review.",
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
          ].map((item, i) => (
            <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i + 0.3 }}>
              <Card className="glass-card border-border/50 h-full">
                <CardHeader>
                  <item.icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.section>

        <motion.footer className="text-center mt-24 text-sm text-muted-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          ThinkTrace — Decision Diary. Track, review, improve.
        </motion.footer>
      </div>
    </div>
  );
}
