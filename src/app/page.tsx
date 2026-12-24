'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { AmbientBackground } from '@/components/AmbientBackground';
import { FadeUp, CountUp } from '@/components/FadeUp';
import { SILHOUETTE_PATH } from '@/components/body/BodyDiagram';
import {
  Activity,
  ArrowUp,
  ArrowRight,
  Bell,
  BookOpen,
  ClipboardList,
  Download,
  FileText,
  FlaskConical,
  HeartPulse,
  MessageSquare,
  Moon,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Users,
  Menu,
  X,
} from 'lucide-react';

const FEATURES = [
  {
    Icon: Activity,
    title: 'Body twin',
    desc: 'Nine body systems mapped from your real labs and daily logs with clear status colors.',
  },
  {
    Icon: FileText,
    title: 'Lab reports',
    desc: 'Upload PDF or photo blood work, review extracted values, and track trends over time.',
  },
  {
    Icon: Bell,
    title: 'Early warnings',
    desc: 'Trend detection surfaces drifting sleep, energy, and vitals before they compound.',
  },
  {
    Icon: MessageSquare,
    title: 'AI assistant',
    desc: 'Ask about symptoms, medicines, and labs with answers grounded in your own profile.',
  },
  {
    Icon: FlaskConical,
    title: 'What-if simulator',
    desc: 'Explore how sleep, hydration, stress, or daily walks could shift each body system.',
  },
  {
    Icon: Stethoscope,
    title: 'Doctor summary',
    desc: 'A clean, printable one-page overview of conditions, labs, and medicines for visits.',
  },
  {
    Icon: ShieldAlert,
    title: 'Emergency card',
    desc: 'Blood group, allergies, medicines, contact details, and a scannable QR code.',
  },
  {
    Icon: Users,
    title: 'Family profiles',
    desc: 'Manage separate health twins for loved ones from one private account.',
  },
];

const SAFETY_PILLARS = [
  {
    Icon: ShieldAlert,
    title: 'Red-flag detection',
    desc: 'Urgent symptom keywords are intercepted immediately with emergency numbers before any AI reply.',
  },
  {
    Icon: BookOpen,
    title: 'Sources shown',
    desc: 'System insights link directly to clinical guidelines and reference ranges behind each status.',
  },
  {
    Icon: ShieldCheck,
    title: 'Information, not diagnosis',
    desc: 'TwinCare explains patterns in plain language and never diagnoses conditions or prescribes doses.',
  },
  {
    Icon: Download,
    title: 'Export and delete your data',
    desc: 'Download your complete record as JSON or permanently delete your account from Settings anytime.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    Icon: ClipboardList,
    title: 'Upload a lab report or log a check-in',
    desc: 'Add blood work PDFs, photos, medicines, and 30-second daily sleep, mood, and vitals logs.',
  },
  {
    step: '02',
    Icon: Activity,
    title: 'See your body twin update',
    desc: 'Rule-based checks flag normal, mild, or attention states across all nine body systems.',
  },
  {
    step: '03',
    Icon: MessageSquare,
    title: 'Ask questions and prepare for visits',
    desc: 'Get plain-language context from the assistant and print a clear summary for your doctor.',
  },
];

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, 42]);
  const figureY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, -24]);

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (typeof window !== 'undefined' && trimmed) {
      sessionStorage.setItem('tc_assistant_prefill', trimmed);
    }
    if (user) {
      router.push('/assistant');
    } else {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('tc_post_login_path', '/assistant');
      }
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <AmbientBackground />
        <div
          className="tc-glass px-6 py-4 flex items-center gap-3 relative z-10"
          style={{ color: 'var(--text-primary)', fontWeight: 500 }}
        >
          <Activity size={18} style={{ color: 'var(--accent)' }} />
          Loading TwinCare…
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <AmbientBackground />

      <div className="relative z-10">
        {/* ── Glass Navbar ── */}
        <header className="sticky top-0 z-30 px-4 sm:px-6 pt-4">
          <div
            className="tc-glass max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4"
            style={{ borderRadius: 'var(--radius-pill)' }}
          >
            <Link
              href="/"
              className="flex items-center gap-2.5 shrink-0"
              style={{ textDecoration: 'none', color: 'var(--text-primary)' }}
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: 'var(--accent)', color: '#FFFFFF' }}
              >
                <Activity size={18} strokeWidth={2} />
              </span>
              <span style={{ fontWeight: 600, fontSize: '1.05rem', letterSpacing: '-0.02em' }}>
                TwinCare
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
              <a
                href="#features"
                className="text-sm font-medium transition-colors hover:text-[#2F5BEA]"
                style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}
              >
                Features
              </a>
              <a
                href="#safety"
                className="text-sm font-medium transition-colors hover:text-[#2F5BEA]"
                style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}
              >
                Safety
              </a>
              <a
                href="#how-it-works"
                className="text-sm font-medium transition-colors hover:text-[#2F5BEA]"
                style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}
              >
                How it works
              </a>
            </nav>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <Link href="/login" className="tc-btn-ghost text-sm px-4 py-2">
                Sign in
              </Link>
              <Link href="/register" className="tc-btn-primary text-sm px-5 py-2.5">
                Meet your twin
              </Link>
            </div>

            <button
              type="button"
              className="sm:hidden p-2 rounded-full"
              onClick={() => setMobileMenu((v) => !v)}
              aria-label={mobileMenu ? 'Close menu' : 'Open menu'}
              style={{
                background: 'rgba(255,255,255,0.6)',
                border: '1px solid rgba(255,255,255,0.8)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              {mobileMenu ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {mobileMenu && (
            <div className="sm:hidden tc-glass max-w-6xl mx-auto mt-2 p-4 flex flex-col gap-2">
              <a
                href="#features"
                onClick={() => setMobileMenu(false)}
                className="tc-btn-ghost w-full"
              >
                Features
              </a>
              <a
                href="#safety"
                onClick={() => setMobileMenu(false)}
                className="tc-btn-ghost w-full"
              >
                Safety
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenu(false)}
                className="tc-btn-ghost w-full"
              >
                How it works
              </a>
              <div className="flex gap-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <Link
                  href="/login"
                  onClick={() => setMobileMenu(false)}
                  className="tc-btn-secondary flex-1 text-sm"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenu(false)}
                  className="tc-btn-primary flex-1 text-sm"
                >
                  Meet your twin
                </Link>
              </div>
            </div>
          )}
        </header>

        {/* ── Hero Section ── */}
        <main className="px-4 sm:px-6 pt-10 sm:pt-14 pb-16 max-w-6xl mx-auto">
          <section ref={heroRef} className="relative flex flex-col items-center">
            {/* Floating Mini-Card 1: Sleep */}
            <div
              className="tc-hero-float tc-glass tc-float-slow items-center gap-3 px-4 py-3 absolute -left-4 top-12 z-20"
              style={{ borderRadius: 20 }}
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'rgba(47, 91, 234, 0.12)', color: 'var(--accent)' }}
              >
                <Moon size={16} strokeWidth={1.8} />
              </span>
              <div className="text-left">
                <p className="text-xs m-0" style={{ color: 'var(--text-secondary)' }}>
                  Sleep
                </p>
                <p className="text-sm font-semibold m-0" style={{ color: 'var(--text-primary)' }}>
                  6h 40m
                </p>
              </div>
            </div>

            {/* Floating Mini-Card 2: Resting heart rate */}
            <div
              className="tc-hero-float tc-glass tc-float-slower items-center gap-3 px-4 py-3 absolute -right-4 top-20 z-20"
              style={{ borderRadius: 20 }}
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'rgba(47, 91, 234, 0.12)', color: 'var(--accent)' }}
              >
                <HeartPulse size={16} strokeWidth={1.8} />
              </span>
              <div className="text-left">
                <p className="text-xs m-0" style={{ color: 'var(--text-secondary)' }}>
                  Resting heart rate
                </p>
                <p
                  className="text-sm font-semibold m-0"
                  style={{ color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}
                >
                  <CountUp target={72} suffix=" bpm" />
                </p>
              </div>
            </div>

            {/* Floating Mini-Card 3: Heart and blood steady */}
            <div
              className="tc-hero-float tc-glass tc-float-mid items-center gap-3 px-4 py-3 absolute left-8 -bottom-5 z-20"
              style={{ borderRadius: 20 }}
            >
              <span
                className="tc-status-dot normal"
                style={{ width: 10, height: 10 }}
                aria-hidden="true"
              />
              <div className="text-left">
                <p className="text-xs m-0" style={{ color: 'var(--text-secondary)' }}>
                  Heart and blood
                </p>
                <p className="text-sm font-semibold m-0" style={{ color: 'var(--text-primary)' }}>
                  Steady
                </p>
              </div>
            </div>

            {/* Floating Circular Glass Icon Buttons */}
            <a
              href="#features"
              aria-label="Explore lab reports"
              className="tc-hero-float tc-glass tc-float-mid tc-lift items-center justify-center w-11 h-11 rounded-full absolute right-12 -bottom-4 z-20"
              style={{ color: 'var(--text-primary)' }}
            >
              <FileText size={17} strokeWidth={1.7} />
            </a>
            <a
              href="#features"
              aria-label="Explore medicines"
              className="tc-hero-float tc-glass tc-float-slower tc-lift items-center justify-center w-10 h-10 rounded-full absolute left-10 bottom-28 z-20"
              style={{ color: 'var(--accent)' }}
            >
              <Pill size={16} strokeWidth={1.7} />
            </a>
            <a
              href="#safety"
              aria-label="Safety first"
              className="tc-hero-float tc-glass tc-float-slow tc-lift items-center justify-center w-10 h-10 rounded-full absolute right-8 bottom-32 z-20"
              style={{ color: 'var(--text-primary)' }}
            >
              <ShieldCheck size={16} strokeWidth={1.7} />
            </a>

            {/* Large Glass Hero Panel */}
            <div
              className="tc-glass w-full relative overflow-hidden px-6 sm:px-10 md:px-14 pt-12 sm:pt-16 pb-12 sm:pb-14 text-center flex flex-col items-center"
              style={{ borderRadius: 32 }}
            >
              <p
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium mb-6 relative z-20"
                style={{
                  background: 'rgba(255, 255, 255, 0.72)',
                  border: '1px solid rgba(255, 255, 255, 0.9)',
                  color: 'var(--text-primary)',
                }}
              >
                <Activity size={14} style={{ color: 'var(--accent)' }} />
                Your personal health digital twin
              </p>

              {/* Giant Wordmark + Overlapping Body Figure Illustration (subtle scroll parallax) */}
              <div className="relative w-full flex items-center justify-center py-4 sm:py-8">
                <motion.h1
                  style={{ y: wordmarkY }}
                  className="tc-hero-wordmark relative z-10"
                >
                  TwinCare
                </motion.h1>

                <motion.svg
                  viewBox="0 0 320 530"
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute z-20"
                  style={{
                    y: figureY,
                    height: 'clamp(190px, 34vw, 390px)',
                    width: 'auto',
                    opacity: 0.9,
                    filter: 'drop-shadow(0 18px 34px rgba(47, 91, 234, 0.22))',
                  }}
                >
                  <defs>
                    <linearGradient id="heroBodyGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="rgba(47, 91, 234, 0.50)" />
                      <stop offset="55%" stopColor="rgba(104, 125, 238, 0.34)" />
                      <stop offset="100%" stopColor="rgba(20, 24, 43, 0.24)" />
                    </linearGradient>
                  </defs>
                  {/* Subtle anatomical halo rings */}
                  <circle
                    cx="160"
                    cy="160"
                    r="58"
                    fill="none"
                    stroke="rgba(47, 91, 234, 0.25)"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                  />
                  <path
                    d={SILHOUETTE_PATH}
                    fill="url(#heroBodyGrad)"
                    stroke="#14182B"
                    strokeWidth="2.4"
                    strokeOpacity="0.62"
                  />
                  {/* Refined heart & brain markers inside the silhouette */}
                  <circle cx="160" cy="48" r="10" fill="#2F5BEA" fillOpacity="0.38" />
                  <circle cx="160" cy="48" r="4" fill="#2F5BEA" />
                  <circle cx="163" cy="156" r="11" fill="#2F5BEA" fillOpacity="0.42" />
                  <circle cx="163" cy="156" r="4.5" fill="#14182B" />
                  <circle cx="160" cy="94" r="5" fill="#2F5BEA" fillOpacity="0.55" />
                </motion.svg>
              </div>

              <p
                className="relative z-20 max-w-xl mx-auto mt-4 sm:mt-6 text-base sm:text-lg"
                style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}
              >
                Know your body before it tells you the hard way.
              </p>

              <div className="relative z-20 flex flex-wrap items-center justify-center gap-3 mt-7">
                <Link href="/register" className="tc-btn-navy">
                  Get started
                  <ArrowRight size={16} strokeWidth={1.8} />
                </Link>
                <a href="#how-it-works" className="tc-btn-secondary">
                  How it works
                </a>
              </div>

              {/* Compact mobile preview metrics so small screens also see real sample data */}
              <div className="lg:hidden grid grid-cols-3 gap-2 w-full max-w-md mt-8 relative z-20">
                <div
                  className="px-2.5 py-2.5 text-center"
                  style={{
                    background: 'rgba(255,255,255,0.68)',
                    borderRadius: 16,
                    border: '1px solid rgba(255,255,255,0.9)',
                  }}
                >
                  <p className="text-[11px] m-0" style={{ color: 'var(--text-secondary)' }}>
                    Sleep
                  </p>
                  <p className="text-xs font-semibold m-0 mt-0.5" style={{ color: 'var(--text-primary)' }}>
                    6h 40m
                  </p>
                </div>
                <div
                  className="px-2.5 py-2.5 text-center"
                  style={{
                    background: 'rgba(255,255,255,0.68)',
                    borderRadius: 16,
                    border: '1px solid rgba(255,255,255,0.9)',
                  }}
                >
                  <p className="text-[11px] m-0" style={{ color: 'var(--text-secondary)' }}>
                    Heart rate
                  </p>
                  <p className="text-xs font-semibold m-0 mt-0.5" style={{ color: 'var(--text-primary)' }}>
                    72 bpm
                  </p>
                </div>
                <div
                  className="px-2.5 py-2.5 text-center"
                  style={{
                    background: 'rgba(255,255,255,0.68)',
                    borderRadius: 16,
                    border: '1px solid rgba(255,255,255,0.9)',
                  }}
                >
                  <p className="text-[11px] m-0" style={{ color: 'var(--text-secondary)' }}>
                    Blood
                  </p>
                  <p
                    className="text-xs font-semibold m-0 mt-0.5 inline-flex items-center gap-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span className="tc-status-dot normal" style={{ width: 6, height: 6 }} />
                    Steady
                  </p>
                </div>
              </div>
            </div>

            {/* ── Glass "Ask your twin" input bar ── */}
            <form
              onSubmit={handleAsk}
              className="tc-glass w-full max-w-2xl mt-8 sm:mt-10 p-2 pl-5 flex items-center gap-3 relative z-20"
              style={{ borderRadius: 'var(--radius-pill)' }}
            >
              <MessageSquare
                size={18}
                strokeWidth={1.7}
                className="shrink-0"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask your twin — e.g. Why has my energy felt low this week?"
                aria-label="Ask your twin"
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm sm:text-base"
                style={{ color: 'var(--text-primary)', fontFamily: 'inherit' }}
              />
              <button
                type="submit"
                aria-label="Send question to assistant"
                className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center border-0 cursor-pointer transition-transform hover:scale-105"
                style={{
                  background: 'var(--accent)',
                  color: '#FFFFFF',
                  boxShadow: '0 6px 18px rgba(47, 91, 234, 0.30)',
                }}
              >
                <ArrowUp size={18} strokeWidth={2} />
              </button>
            </form>
          </section>

          {/* ── How it works ── */}
          <section id="how-it-works" className="mt-24 sm:mt-28 scroll-mt-28">
            <FadeUp>
              <div className="text-center max-w-xl mx-auto mb-10">
                <p
                  className="text-sm font-medium mb-2"
                  style={{ color: 'var(--accent)' }}
                >
                  How it works
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-semibold"
                  style={{ letterSpacing: '-0.025em', color: 'var(--text-primary)' }}
                >
                  Three quiet steps from raw data to clarity
                </h2>
              </div>
            </FadeUp>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {HOW_IT_WORKS.map(({ step, Icon, title, desc }, i) => (
                <FadeUp key={step} delay={i * 70}>
                  <div className="tc-glass tc-lift p-6 h-full flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span
                        className="w-11 h-11 rounded-2xl flex items-center justify-center"
                        style={{
                          background: 'rgba(255, 255, 255, 0.85)',
                          color: 'var(--accent)',
                          border: '1px solid rgba(255, 255, 255, 0.95)',
                        }}
                      >
                        <Icon size={20} strokeWidth={1.7} />
                      </span>
                      <span
                        className="text-sm font-semibold"
                        style={{ color: 'var(--text-disabled)', fontVariantNumeric: 'tabular-nums' }}
                      >
                        0<CountUp target={i + 1} />
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold mb-1.5">{title}</h3>
                      <p className="text-sm m-0" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {desc}
                      </p>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          </section>

          {/* ── What your twin does (2 rows of 4 white glass cards) ── */}
          <section id="features" className="mt-24 sm:mt-28 scroll-mt-28">
            <FadeUp>
              <div className="text-center max-w-xl mx-auto mb-10">
                <p className="text-sm font-medium mb-2" style={{ color: 'var(--accent)' }}>
                  Features
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-semibold"
                  style={{ letterSpacing: '-0.025em', color: 'var(--text-primary)' }}
                >
                  What your twin does
                </h2>
                <p className="mt-3 text-base m-0" style={{ color: 'var(--text-secondary)' }}>
                  Every feature here is live inside TwinCare today.
                </p>
              </div>
            </FadeUp>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {FEATURES.map(({ Icon, title, desc }, i) => (
                <FadeUp key={title} delay={(i % 4) * 60}>
                  <div
                    className="tc-lift p-6 h-full flex flex-col gap-3"
                    style={{
                      background: 'rgba(255, 255, 255, 0.72)',
                      border: '1px solid rgba(255, 255, 255, 0.88)',
                      borderRadius: 24,
                      boxShadow: '0 10px 32px rgba(60, 80, 160, 0.09)',
                    }}
                  >
                    <span
                      className="w-10 h-10 rounded-2xl flex items-center justify-center"
                      style={{
                        background: 'rgba(47, 91, 234, 0.10)',
                        color: 'var(--accent)',
                      }}
                    >
                      <Icon size={19} strokeWidth={1.7} />
                    </span>
                    <h3 className="text-base font-semibold">{title}</h3>
                    <p
                      className="text-sm m-0"
                      style={{ color: 'var(--text-secondary)', lineHeight: 1.55 }}
                    >
                      {desc}
                    </p>
                  </div>
                </FadeUp>
              ))}
            </div>
          </section>

          {/* ── Safety first band ── */}
          <section id="safety" className="mt-24 sm:mt-28 scroll-mt-28">
            <FadeUp>
              <div className="tc-glass p-7 sm:p-10 md:p-12" style={{ borderRadius: 32 }}>
                <div className="max-w-2xl mb-8">
                  <p className="text-sm font-medium mb-2" style={{ color: 'var(--accent)' }}>
                    Safety first
                  </p>
                  <h2
                    className="text-3xl sm:text-4xl font-semibold"
                    style={{ letterSpacing: '-0.025em', color: 'var(--text-primary)' }}
                  >
                    Built to inform clearly and keep you in control
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {SAFETY_PILLARS.map(({ Icon, title, desc }) => (
                    <div
                      key={title}
                      className="p-5 flex flex-col gap-3"
                      style={{
                        background: 'rgba(255, 255, 255, 0.84)',
                        border: '1px solid rgba(255, 255, 255, 0.96)',
                        borderRadius: 20,
                      }}
                    >
                      <span
                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{
                          background: 'rgba(20, 24, 43, 0.06)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Icon size={18} strokeWidth={1.7} />
                      </span>
                      <h3 className="text-sm font-semibold">{title}</h3>
                      <p
                        className="text-sm m-0"
                        style={{ color: 'var(--text-secondary)', lineHeight: 1.55 }}
                      >
                        {desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </FadeUp>
          </section>

          {/* ── Closing CTA ── */}
          <section className="mt-20 sm:mt-24 text-center">
            <FadeUp>
              <div className="tc-glass px-6 py-12 sm:py-16 max-w-4xl mx-auto" style={{ borderRadius: 32 }}>
                <h2
                  className="text-2xl sm:text-4xl font-semibold max-w-xl mx-auto"
                  style={{ letterSpacing: '-0.025em', color: 'var(--text-primary)' }}
                >
                  Ready to meet your health twin?
                </h2>
                <p className="mt-3 text-base max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
                  Create an account in seconds or explore the seeded demo profile right away.
                </p>
                <div className="flex flex-wrap justify-center gap-3 mt-7">
                  <Link href="/register" className="tc-btn-navy">
                    Get started
                    <ArrowRight size={16} strokeWidth={1.8} />
                  </Link>
                  <Link href="/login" className="tc-btn-secondary">
                    Sign in to demo
                  </Link>
                </div>
              </div>
            </FadeUp>
          </section>
        </main>

        {/* ── Footer (4 columns, real links only, no fake phone/socials) ── */}
        <footer className="px-4 sm:px-6 pb-10 pt-8 max-w-6xl mx-auto">
          <div className="tc-glass px-6 sm:px-10 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                  Product
                </p>
                <ul className="list-none p-0 m-0 space-y-2 text-sm">
                  <li>
                    <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#how-it-works" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      How it works
                    </a>
                  </li>
                  <li>
                    <Link href="/register" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      Create account
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      Sign in
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                  Safety
                </p>
                <ul className="list-none p-0 m-0 space-y-2 text-sm">
                  <li>
                    <a href="#safety" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      Red-flag detection
                    </a>
                  </li>
                  <li>
                    <a href="#safety" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      Clinical sources
                    </a>
                  </li>
                  <li>
                    <Link href="/settings" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      Export or delete data
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                  About
                </p>
                <ul className="list-none p-0 m-0 space-y-2 text-sm">
                  <li style={{ color: 'var(--text-secondary)' }}>
                    Personal health digital twin
                  </li>
                  <li>
                    <a
                      href="https://github.com/Deepaliluthra185/TwinCare"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}
                    >
                      Source on GitHub
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                  Contact
                </p>
                <ul className="list-none p-0 m-0 space-y-2 text-sm">
                  <li>
                    <a
                      href="https://github.com/Deepaliluthra185/TwinCare/issues"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}
                    >
                      Report an issue
                    </a>
                  </li>
                  <li>
                    <Link href="/assistant" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      Ask the assistant
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div
              className="mt-8 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              style={{
                borderTop: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <div className="flex items-center gap-2 font-medium" style={{ color: 'var(--text-primary)' }}>
                <Activity size={14} style={{ color: 'var(--accent)' }} />
                TwinCare
              </div>
              <p className="m-0 max-w-xl">
                TwinCare provides health information, not medical diagnosis. Always consult a qualified healthcare professional for medical advice.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
