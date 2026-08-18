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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /*
   * IMPORTANT:
   * Use the deployed Railway backend directly.
   *
   * This avoids accidentally using localhost on the
   * deployed/mobile version of the application.
   */
  const API_URL =
    'https://ai-invoice-backend66-production.up.railway.app';

  // ============================================================
  // Logout
  // ============================================================

  function handleLogout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');

    router.push('/login');
  }

  // ============================================================
  // Navigation
  // ============================================================

  function goToDashboard() {
    setMobileMenuOpen(false);
    router.push('/dashboard');
  }

  // ============================================================
  // Send AI message
  // ============================================================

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
      const token = localStorage.getItem('access_token');

      // ----------------------------------------------------------
      // Check authentication
      // ----------------------------------------------------------

      if (!token) {
        setError('Your session has expired. Please login again.');
        router.push('/login');
        return;
      }

      console.log('AI API URL:', API_URL);
      console.log('Token exists:', !!token);

      // ----------------------------------------------------------
      // Call backend
      // ----------------------------------------------------------

      const response = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          message: userMessage,
        }),
      });

      // ----------------------------------------------------------
      // Read response safely
      // ----------------------------------------------------------

      const contentType = response.headers.get('content-type') || '';

      let data: any;

      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();

        data = {
          message: text,
        };
      }

      console.log('AI response status:', response.status);
      console.log('AI response:', data);

      // ----------------------------------------------------------
      // Handle unauthorized
      // ----------------------------------------------------------

      if (response.status === 401) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('token');

        setError(
          'Your authentication token is invalid or expired. Please login again.',
        );

        router.push('/login');

        return;
      }

      // ----------------------------------------------------------
      // Handle other backend errors
      // ----------------------------------------------------------

      if (!response.ok) {
        let backendMessage = 'Failed to get AI response.';

        if (Array.isArray(data?.message)) {
          backendMessage = data.message.join(', ');
        } else if (typeof data?.message === 'string') {
          backendMessage = data.message;
        } else if (typeof data?.error === 'string') {
          backendMessage = data.error;
        }

        throw new Error(backendMessage);
      }

      // ----------------------------------------------------------
      // Get AI response
      // ----------------------------------------------------------

      const assistantMessage =
        data?.message ||
        data?.response ||
        data?.answer ||
        data?.text ||
        'I received your request, but I could not generate a response.';

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: String(assistantMessage),
        },
      ]);
    } catch (err) {
      console.error('AI Chat Error:', err);

      if (err instanceof TypeError) {
        setError(
          'Unable to connect to the AI server. Please check your internet connection and try again.',
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          'Something went wrong while contacting the AI assistant.',
        );
      }
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // Enter key
  // ============================================================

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

  // ============================================================
  // Render
  // ============================================================

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900">
      <div className="flex min-h-[100dvh]">

        {/* =====================================================
            DESKTOP SIDEBAR
        ====================================================== */}

        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">

          {/* Logo */}

          <div className="flex h-20 shrink-0 items-center border-b border-slate-200 px-6">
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

          <nav className="flex-1 overflow-y-auto px-4 py-6">

            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Main Menu
            </p>

            <button
              onClick={goToDashboard}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>▦</span>
              Dashboard
            </button>

            <button
              onClick={goToDashboard}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>▤</span>
              Invoices
            </button>

            <button
              onClick={goToDashboard}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>♙</span>
              Customers
            </button>

            <button
              onClick={goToDashboard}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>◷</span>
              Reminders
            </button>

            {/* AI Assistant */}

            <button
              className="mb-2 flex w-full items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-left text-sm font-medium text-white"
            >
              <span>✦</span>
              AI Assistant
            </button>

            <p className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              System
            </p>

            <button
              onClick={goToDashboard}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>⚙</span>
              Settings
            </button>

          </nav>

          {/* User */}

          <div className="shrink-0 border-t border-slate-200 p-4">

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

        {/* =====================================================
            MAIN CONTENT
        ====================================================== */}

        <main className="flex min-h-[100dvh] min-w-0 flex-1 flex-col">

          {/* =================================================
              HEADER
          ================================================== */}

          <header className="relative z-30 flex min-h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 py-3 sm:px-6 lg:h-20 lg:px-10 lg:py-0">

            {/* Left */}

            <div className="flex min-w-0 items-center gap-3">

              {/* Mobile menu */}

              <button
                onClick={() =>
                  setMobileMenuOpen((prev) => !prev)
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-lg text-slate-700 lg:hidden"
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
              >
                ☰
              </button>

              <div className="min-w-0">
                <p className="hidden text-sm text-slate-500 sm:block">
                  InvoiceAI
                </p>

                <h2 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
                  AI Assistant
                </h2>
              </div>

            </div>

            {/* Desktop buttons */}

            <div className="hidden items-center gap-3 sm:flex">

              <button
                onClick={goToDashboard}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                ← Dashboard
              </button>

              <button
                onClick={handleLogout}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                Logout
              </button>

            </div>

            {/* Mobile dashboard */}

            <button
              onClick={goToDashboard}
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 sm:hidden"
            >
              Dashboard
            </button>

          </header>

          {/* =================================================
              MOBILE MENU
          ================================================== */}

          {mobileMenuOpen && (
            <div className="relative z-20 border-b border-slate-200 bg-white p-3 shadow-sm lg:hidden">

              <div className="space-y-1">

                <button
                  onClick={goToDashboard}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <span>▦</span>
                  Dashboard
                </button>

                <button
                  onClick={goToDashboard}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <span>▤</span>
                  Invoices
                </button>

                <button
                  onClick={goToDashboard}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <span>♙</span>
                  Customers
                </button>

                <button
                  onClick={goToDashboard}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <span>◷</span>
                  Reminders
                </button>

                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-left text-sm font-medium text-white"
                >
                  <span>✦</span>
                  AI Assistant
                </button>

                <button
                  onClick={goToDashboard}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <span>⚙</span>
                  Settings
                </button>

                <div className="my-3 border-t border-slate-200" />

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600"
                >
                  Logout
                </button>

              </div>

            </div>
          )}

          {/* =================================================
              CHAT AREA
          ================================================== */}

          <div className="flex min-h-0 flex-1 flex-col p-2 sm:p-4 md:p-6 lg:p-10">

            <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:rounded-2xl">

              {/* =================================================
                  CHAT HEADER
              ================================================== */}

              <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 sm:py-5">

                <div className="flex items-center gap-3 sm:gap-4">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-lg text-white sm:h-12 sm:w-12 sm:rounded-xl sm:text-xl">
                    ✦
                  </div>

                  <div className="min-w-0">

                    <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                      InvoiceAI Assistant
                    </h1>

                    <div className="mt-1 flex items-center gap-2">

                      <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />

                      <p className="text-xs text-slate-500">
                        AI assistant is online
                      </p>

                    </div>

                  </div>

                </div>

              </div>

              {/* =================================================
                  MESSAGES
              ================================================== */}

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-slate-50 p-3 sm:space-y-6 sm:p-6">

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
                      className={`flex w-full max-w-[95%] items-start gap-2 sm:max-w-[85%] sm:gap-3 ${
                        message.role === 'user'
                          ? 'flex-row-reverse'
                          : 'flex-row'
                      }`}
                    >

                      {/* Avatar */}

                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold sm:h-9 sm:w-9 sm:text-xs ${
                          message.role === 'user'
                            ? 'bg-slate-900 text-white'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {message.role === 'user' ? 'AA' : 'AI'}
                      </div>

                      {/* Message */}

                      <div
                        className={`min-w-0 max-w-[calc(100%-40px)] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 ${
                          message.role === 'user'
                            ? 'bg-slate-900 text-white'
                            : 'border border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words text-sm leading-6">
                          {message.content}
                        </p>
                      </div>

                    </div>

                  </div>
                ))}

                {/* Loading */}

                {loading && (
                  <div className="flex justify-start">

                    <div className="flex items-start gap-2 sm:gap-3">

                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700 sm:h-9 sm:w-9 sm:text-xs">
                        AI
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:px-5 sm:py-4">

                        <div className="flex items-center gap-1.5">

                          <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />

                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                            style={{
                              animationDelay: '150ms',
                            }}
                          />

                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                            style={{
                              animationDelay: '300ms',
                            }}
                          />

                        </div>

                      </div>

                    </div>

                  </div>
                )}

              </div>

              {/* =================================================
                  ERROR
              ================================================== */}

              {error && (
                <div className="shrink-0 border-t border-red-100 bg-red-50 px-3 py-3 sm:px-6">

                  <div className="flex items-start gap-2">

                    <span className="mt-0.5 shrink-0 text-red-600">
                      ⚠
                    </span>

                    <p className="min-w-0 text-xs font-medium leading-5 text-red-700 sm:text-sm">
                      {error}
                    </p>

                  </div>

                </div>
              )}

              {/* =================================================
                  INPUT
              ================================================== */}

              <div className="shrink-0 border-t border-slate-200 bg-white p-2.5 sm:p-5">

                <form
                  onSubmit={handleSend}
                  className="flex items-end gap-2 sm:gap-3"
                >

                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about your invoices..."
                    rows={1}
                    disabled={loading}
                    enterKeyHint="send"
                    className="max-h-32 min-h-[48px] min-w-0 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[52px] sm:px-4 sm:py-3.5"
                  />

                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:h-[52px] sm:w-auto sm:px-5"
                    aria-label="Send message"
                  >

                    {loading ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      <>
                        <span className="hidden sm:inline">
                          Send
                        </span>

                        <span className="sm:ml-2">
                          ↑
                        </span>
                      </>
                    )}

                  </button>

                </form>

                <p className="mt-2 hidden text-center text-xs text-slate-400 sm:block">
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
