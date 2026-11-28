import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Target,
  BarChart3,
  BookHeart,
  Flame,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import Logo from '../components/ui/Logo';
import Button from '../components/ui/Button';
import { HeroHobbyIllustration } from '../components/ui/Illustrations';
import { HOBBY_CATEGORIES } from '../utils/constants';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Organize Every Hobby',
    description:
      'Keep painting, music, fitness, coding, and reading neatly structured with categories, covers, and status tracking.',
    tone: 'bg-pastel-mint text-sage-700',
  },
  {
    icon: Clock,
    title: 'Log Focused Sessions',
    description:
      'Record hours, minutes, and reflections after every session. Your total time per hobby updates automatically.',
    tone: 'bg-pastel-sky text-sky-700',
  },
  {
    icon: Target,
    title: 'Set Meaningful Goals',
    description:
      'Define hour, session, book, or project targets with deadlines, live progress bars, and milestone statuses.',
    tone: 'bg-pastel-peach text-orange-700',
  },
  {
    icon: BarChart3,
    title: 'Visual Progress & Streaks',
    description:
      'Understand your weekly rhythm, monthly growth, activity heatmap, and longest streaks with interactive charts.',
    tone: 'bg-pastel-lavender text-violet-700',
  },
  {
    icon: BookHeart,
    title: 'Personal Hobby Journal',
    description:
      'Capture memories, breakthroughs, and photographs from your creative journey in a calm card-based journal.',
    tone: 'bg-pastel-blush text-rose-700',
  },
  {
    icon: Flame,
    title: 'Stay Consistent',
    description:
      'Build gentle momentum with daily streak tracking and encouraging insights tailored to your personal pace.',
    tone: 'bg-pastel-butter text-amber-800',
  },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-cream-50 text-slate-800 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-cream-50/90 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-4 flex items-center justify-between">
          <Link to="/">
            <Logo size="md" />
          </Link>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button icon={ArrowRight}>Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Log in</Button>
                </Link>
                <Link to="/register">
                  <Button>Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sage-100 text-sage-800 text-xs font-semibold border border-sage-200">
              <Sparkles className="w-3.5 h-3.5 text-sage-600" />
              <span>Your Calm Personal Hobby Sanctuary</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Track Your Passion.{' '}
              <span className="text-sage-600">Celebrate Your Progress.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              HobbyTrack helps you organize your creative interests, log practice hours, achieve
              personal milestones, and preserve memories in a private hobby journal — all in one
              serene workspace.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                <Button size="lg" icon={ArrowRight}>
                  {isAuthenticated ? 'Open Dashboard' : 'Start Tracking Free'}
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/login">
                  <Button variant="outline" size="lg">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sage-600" />
                Private & secure workspace
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sage-600" />
                Visual charts & streaks
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sage-600" />
                Photo hobby journal
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 bg-gradient-to-tr from-sage-100/70 via-pastel-peach/40 to-pastel-lavender/40 rounded-full blur-3xl -z-10" />
            <HeroHobbyIllustration />
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="py-10 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">
            Designed for every creative & personal interest
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {HOBBY_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <span
                  key={cat.name}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border ${cat.bg} ${cat.text} ${cat.border}`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.name}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Everything you need to nurture your hobbies
            </h2>
            <p className="text-slate-600 mt-3 text-base sm:text-lg">
              Thoughtful tools built to make consistency effortless and every small win visible.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white rounded-2xl p-6 border border-slate-100 shadow-card hover:shadow-soft transition-all duration-200"
                >
                  <div className={`w-12 h-12 rounded-2xl ${f.tone} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-sage-700 to-sage-600 rounded-3xl p-8 sm:p-12 text-center text-white shadow-soft">
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            Ready to make more time for what you love?
          </h2>
          <p className="text-sage-100 mt-3 max-w-xl mx-auto text-sm sm:text-base">
            Create your free HobbyTrack account in seconds and start logging your favorite
            pursuits today.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to={isAuthenticated ? '/dashboard' : '/register'}>
              <Button
                size="lg"
                className="bg-white text-sage-800 hover:bg-cream-50"
                icon={ArrowRight}
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-200/70 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
          <Logo size="sm" />
          <p>HobbyTrack — Track Your Passion. Celebrate Your Progress.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
