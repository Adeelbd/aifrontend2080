'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError('');

    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);

      const API_URL =
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Invalid email or password.',
        );
      }

      // Make sure the backend returned a JWT
      if (!data.access_token) {
        throw new Error('Login successful, but no access token was received.');
      }

      // Save JWT token
      localStorage.setItem('access_token', data.access_token);

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">

        {/* Left branding section */}
        <section className="relative hidden overflow-hidden bg-slate-950 lg:flex lg:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute -left-30 -top-30 h-[350px] w-[350px] rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="absolute -bottom-25 -right-25 h-[350px] w-[350px] rounded-full bg-blue-500/20 blur-3xl" />
          </div>

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">

            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-sm font-bold text-slate-950 shadow-lg">
                AI
              </div>

              <div>
                <h1 className="text-lg font-bold text-white">
                  InvoiceAI
                </h1>

                <p className="text-xs text-slate-400">
                  Management Platform
                </p>
              </div>
            </div>

            {/* Main message */}
            <div className="max-w-xl">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Smart invoice management
              </div>

              <h2 className="text-4xl font-bold leading-tight text-white xl:text-5xl">
                Manage your invoices.
                <span className="block text-slate-400">
                  Get paid faster.
                </span>
              </h2>

              <p className="mt-6 max-w-lg text-base leading-7 text-slate-400">
                Create invoices, track payments, monitor overdue bills,
                and manage your customers from one intelligent workspace.
              </p>

              {/* Features */}
              <div className="mt-10 grid gap-4 sm:grid-cols-2">

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white">
                    ✓
                  </div>

                  <p className="font-semibold text-white">
                    Smart tracking
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Track pending, paid and overdue invoices.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white">
                    ✦
                  </div>

                  <p className="font-semibold text-white">
                    AI powered
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Intelligent tools for your billing workflow.
                  </p>
                </div>

              </div>
            </div>

            <p className="text-sm text-slate-500">
              © 2026 InvoiceAI. All rights reserved.
            </p>

          </div>
        </section>

        {/* Login section */}
        <section className="flex w-full items-center justify-center px-6 py-10 lg:w-1/2">
          <div className="w-full max-w-md">

            {/* Mobile logo */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
                AI
              </div>

              <div>
                <h1 className="text-lg font-bold">
                  InvoiceAI
                </h1>

                <p className="text-xs text-slate-500">
                  Management Platform
                </p>
              </div>

            </div>

            {/* Heading */}
            <div className="mb-8">

              <p className="mb-3 text-sm font-semibold text-slate-500">
                Welcome back
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Sign in to your account
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Enter your credentials to access your invoice dashboard.
              </p>

            </div>

            {/* Error */}
            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Login form */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                />
              </div>

              {/* Password */}
              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <button
                    type="button"
                    disabled={loading}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 disabled:cursor-not-allowed"
                  >
                    Forgot password?
                  </button>

                </div>

                <div className="relative">

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    disabled={loading}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>

                </div>

              </div>

              {/* Remember */}
              <div className="flex items-center gap-2">

                <input
                  id="remember"
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300"
                />

                <label
                  htmlFor="remember"
                  className="text-sm text-slate-500"
                >
                  Remember me
                </label>

              </div>

              {/* Login button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}

              </button>

            </form>

            {/* Signup */}
            <div className="mt-8 text-center text-sm text-slate-500">

              Don&apos;t have an account?{' '}

              <Link
                href="/signup"
                className="font-semibold text-slate-900 hover:underline"
              >
                Create an account
              </Link>

            </div>

            {/* Security */}
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <span>🔒</span>
              Your account is protected with secure authentication.
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}