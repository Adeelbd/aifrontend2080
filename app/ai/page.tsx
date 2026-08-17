'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function AIAssistantPage() {
  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am your InvoiceAI assistant. I can help you understand and manage your invoices. Ask me something like "What invoices do I have?"',
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // =========================
  // Logout
  // =========================
  function handleLogout() {
    localStorage.removeItem('token');
    router.push('/login');
  }

  // =========================
  // Send message
  // =========================
  async function handleSend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const userMessage = input.trim();

    if (!userMessage || loading) {
      return;
    }

    setError('');

    // Add user message immediately
    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        content: userMessage,
      },
    ]);

    setInput('');
    setLoading(true);

    try {
      // =========================
      // Get JWT token
      // =========================
      const token = localStorage.getItem('access_token');

      if (!token) {
        setError('Your session has expired. Please login again.');
        setLoading(false);
        return;
      }

      // =========================
      // Call AI backend
      // =========================
      const response = await fetch('http://localhost:3000/ai/chat', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          message: userMessage,
        }),
      });

      const data = await response.json();

      // =========================
      // Handle backend error
      // =========================
      if (!response.ok) {
        if (response.status === 401) {
          setError(
            'Your authentication token is invalid or expired. Please login again.',
          );

          return;
        }

        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Failed to get AI response.',
        );
      }

      // =========================
      // Add AI response
      // =========================
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            data.message ||
            'I received your request, but I could not generate a response.',
        },
      ]);
    } catch (err) {
      console.error('AI Chat Error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while contacting the AI assistant.',
      );
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // Enter key
  // =========================
  function handleKeyDown(
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();

      const form = e.currentTarget.form;

      if (form) {
        form.requestSubmit();
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">

        {/* =========================
            Sidebar
        ========================= */}
        <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">

          {/* Logo */}
          <div className="flex h-20 items-center border-b border-slate-200 px-6">
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white">
                AI
              </div>

              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  InvoiceAI
                </h1>

                <p className="text-xs text-slate-500">
                  Management Platform
                </p>
              </div>

            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6">

            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Main Menu
            </p>

            {/* Dashboard */}
            <button
              onClick={() => router.push('/dashboard')}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>▦</span>
              Dashboard
            </button>

            {/* Invoices */}
            <button
              onClick={() => router.push('/dashboard')}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>▤</span>
              Invoices
            </button>

            {/* Customers */}
            <button
              onClick={() => router.push('/dashboard')}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>♙</span>
              Customers
            </button>

            {/* Reminders */}
            <button
              onClick={() => router.push('/dashboard')}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>◷</span>
              Reminders
            </button>

            {/* AI Assistant */}
            <button
              className="mb-2 flex w-full items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white"
            >
              <span>✦</span>
              AI Assistant
            </button>

            <p className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              System
            </p>

            {/* Settings */}
            <button
              onClick={() => router.push('/dashboard')}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>⚙</span>
              Settings
            </button>

          </nav>

          {/* =========================
              User + Logout
          ========================= */}
          <div className="border-t border-slate-200 p-4">

            <div className="rounded-xl bg-slate-50 p-3">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700">
                  AA
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    Adeel Ahmed
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    Administrator
                  </p>
                </div>

              </div>

              <button
                onClick={handleLogout}
                className="mt-3 flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                Logout
              </button>

            </div>

          </div>

        </aside>

        {/* =========================
            Main Content
        ========================= */}
        <main className="flex min-w-0 flex-1 flex-col">

          {/* Header */}
          <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 lg:px-10">

            <div>
              <p className="text-sm text-slate-500">
                InvoiceAI
              </p>

              <h2 className="text-xl font-bold text-slate-900">
                AI Assistant
              </h2>
            </div>

            <div className="flex items-center gap-3">

              {/* Back */}
              <button
                onClick={() => router.push('/dashboard')}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                ← Dashboard
              </button>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                Logout
              </button>

            </div>

          </header>

          {/* =========================
              Chat Area
          ========================= */}
          <div className="flex flex-1 flex-col p-4 sm:p-6 lg:p-10">

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              {/* Chat Header */}
              <div className="border-b border-slate-200 bg-white px-6 py-5">

                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-xl text-white">
                    ✦
                  </div>

                  <div>
                    <h1 className="text-lg font-bold text-slate-900">
                      InvoiceAI Assistant
                    </h1>

                    <div className="mt-1 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />

                      <p className="text-xs text-slate-500">
                        AI assistant is online
                      </p>
                    </div>
                  </div>

                </div>

              </div>

              {/* Messages */}
              <div className="flex-1 space-y-6 overflow-y-auto bg-slate-50 p-6">

                {messages.map((message, index) => (

                  <div
                    key={index}
                    className={`flex ${
                      message.role === 'user'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >

                    <div
                      className={`flex max-w-[85%] items-start gap-3 ${
                        message.role === 'user'
                          ? 'flex-row-reverse'
                          : 'flex-row'
                      }`}
                    >

                      {/* Avatar */}
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          message.role === 'user'
                            ? 'bg-slate-900 text-white'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {message.role === 'user' ? 'AA' : 'AI'}
                      </div>

                      {/* Message */}
                      <div
                        className={`rounded-2xl px-4 py-3 ${
                          message.role === 'user'
                            ? 'bg-slate-900 text-white'
                            : 'border border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm leading-6">
                          {message.content}
                        </p>
                      </div>

                    </div>

                  </div>

                ))}

                {/* Loading */}
                {loading && (
                  <div className="flex justify-start">

                    <div className="flex items-start gap-3">

                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                        AI
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4">

                        <div className="flex items-center gap-1.5">

                          <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />

                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                            style={{ animationDelay: '150ms' }}
                          />

                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                            style={{ animationDelay: '300ms' }}
                          />

                        </div>

                      </div>

                    </div>

                  </div>
                )}

              </div>

              {/* Error */}
              {error && (
                <div className="border-t border-red-100 bg-red-50 px-6 py-3">

                  <p className="text-sm font-medium text-red-700">
                    {error}
                  </p>

                </div>
              )}

              {/* Input */}
              <div className="border-t border-slate-200 bg-white p-4 sm:p-5">

                <form
                  onSubmit={handleSend}
                  className="flex items-end gap-3"
                >

                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about your invoices..."
                    rows={1}
                    disabled={loading}
                    className="min-h-[52px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="flex h-[52px] items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      <>
                        Send
                        <span className="ml-2">↑</span>
                      </>
                    )}
                  </button>

                </form>

                <p className="mt-2 text-center text-xs text-slate-400">
                  Press Enter to send · Shift + Enter for a new line
                </p>

              </div>

            </div>

          </div>

        </main>

      </div>
    </div>
  );
} 